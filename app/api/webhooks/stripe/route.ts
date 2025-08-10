import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { getSanityWriteClient } from "@/lib/sanity/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

interface CartItem {
  sku: string;
  productId?: string;
  displaySku?: string;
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
        // Retrieve expanded line items to reconstruct items
        const fullSession = await stripe.checkout.sessions.retrieve(
          session.id,
          {
            expand: ["line_items", "line_items.data.price.product"],
          }
        );
        await handleSuccessfulPayment(fullSession);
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
    const { user_id } = session.metadata || {};

    if (!user_id) {
      console.error("Missing required metadata in session");
      return;
    }

    const li = (session.line_items?.data ||
      []) as Stripe.ApiList<Stripe.LineItem>["data"];
    const items: CartItem[] = (li || []).map((line: Stripe.LineItem) => {
      const prod = (line.price?.product || null) as Stripe.Product | null;
      const md = (prod?.metadata || {}) as Record<string, string>;
      return {
        sku: md.sku || prod?.metadata?.sku || prod?.id || "",
        productId: md.productId || undefined,
        displaySku: md.displaySku || undefined,
        title: (prod?.name || line.description || "") as string,
        price: line.price?.unit_amount || 0,
        qty: line.quantity || 1,
        imageUrl:
          Array.isArray(prod?.images) && prod.images.length > 0
            ? prod.images[0]
            : undefined,
      };
    });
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
        _key: item.productId || item.sku,
        sku: item.sku,
        productId: item.productId,
        displaySku: item.displaySku,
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
        const product = item.productId
          ? await sanityClient.fetch(`*[_type == "product" && _id == $id][0]`, {
              id: item.productId,
            })
          : await sanityClient.fetch(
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
