import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getSanityWriteClient } from "@/lib/sanity/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-07-30.basil",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

interface CartItem {
  sku: string;
  title: string;
  price: number;
  qty: number;
  imageUrl?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing Stripe signature" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session;
        await handleSuccessfulPayment(session);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handleSuccessfulPayment(session: Stripe.Checkout.Session) {
  try {
    const { user_id, cart_items } = session.metadata || {};

    if (!user_id || !cart_items) {
      console.error("Missing required metadata in session");
      return;
    }

    const items: CartItem[] = JSON.parse(cart_items);
    const sanityClient = getSanityWriteClient();

    if (!sanityClient) {
      console.error("Sanity write client not available");
      return;
    }

    // Create order document in Sanity
    const order = {
      _type: "order",
      userId: user_id,
      stripeSessionId: session.id,
      paymentIntentId: session.payment_intent,
      status: "completed",
      total: session.amount_total || 0,
      currency: session.currency || "eur",
      customerEmail: session.customer_details?.email,
      customerName: session.customer_details?.name,
      items: items.map((item: CartItem) => ({
        _type: "orderItem",
        _key: item.sku,
        sku: item.sku,
        title: item.title,
        price: item.price,
        quantity: item.qty,
        imageUrl: item.imageUrl,
      })),
      createdAt: new Date().toISOString(),
    };

    // Save order to Sanity
    const result = await sanityClient.create(order);
    console.log("Order created:", result._id);

    // Update product inventory
    for (const item of items) {
      try {
        // Fetch current product
        const product = await sanityClient.fetch(
          `*[_type == "product" && sku == $sku][0]`,
          { sku: item.sku }
        );

        if (product && typeof product.inventory === "number") {
          const newInventory = Math.max(0, product.inventory - item.qty);

          // Update inventory
          await sanityClient
            .patch(product._id)
            .set({ inventory: newInventory })
            .commit();

          console.log(
            `Updated inventory for ${item.sku}: ${product.inventory} -> ${newInventory}`
          );
        }
      } catch (inventoryError) {
        console.error(
          `Failed to update inventory for ${item.sku}:`,
          inventoryError
        );
      }
    }
  } catch (error) {
    console.error("Error handling successful payment:", error);
  }
}
