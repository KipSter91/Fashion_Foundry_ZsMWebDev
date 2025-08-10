import { NextRequest } from "next/server";
import Stripe from "stripe";
import { getSanityWriteClient } from "@/lib/sanity/client";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret)
    return new Response("Missing webhook config", { status: 400 });

  const raw = await req.text();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return new Response(`Webhook Error: ${msg}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      const sanity = getSanityWriteClient();
      if (!sanity)
        return new Response("Sanity client unavailable", { status: 500 });

      // Idempotency: skip if already created
      const existing = await sanity.fetch(
        `*[_type == "order" && stripeSessionId == $sid][0]{ _id }`,
        { sid: session.id }
      );
      if (existing?._id) return new Response("ok");

      const { user_id, user_email, user_name, cart_items } =
        session.metadata || {};
      const items: Array<{
        sku: string;
        productId?: string;
        displaySku?: string;
        title: string;
        price: number;
        qty: number;
        imageUrl?: string;
      }> = cart_items ? JSON.parse(cart_items) : [];

      const order = {
        _type: "order",
        userId: user_id,
        stripeSessionId: session.id,
        paymentIntentId: session.payment_intent,
        status: "completed",
        total: session.amount_total || 0,
        currency: session.currency || "eur",
        customerEmail:
          session.customer_details?.email || user_email || undefined,
        customerName: session.customer_details?.name || user_name || undefined,
        items: items.map((i) => ({
          _type: "orderItem",
          _key: i.productId || i.sku,
          sku: i.sku,
          productId: i.productId,
          displaySku: i.displaySku,
          title: i.title,
          price: i.price,
          quantity: i.qty,
          imageUrl: i.imageUrl,
        })),
        createdAt: new Date().toISOString(),
      } as const;

      const created = await sanity.create(order);

      // Decrement inventory
      for (const i of items) {
        try {
          const product = i.productId
            ? await sanity.fetch(
                `*[_type == "product" && _id == $id][0]{ _id, inventory }`,
                { id: i.productId }
              )
            : await sanity.fetch(
                `*[_type == "product" && sku == $sku][0]{ _id, inventory }`,
                { sku: i.sku }
              );
          if (product && typeof product.inventory === "number") {
            const newInventory = Math.max(0, product.inventory - i.qty);
            await sanity
              .patch(product._id)
              .set({ inventory: newInventory })
              .commit();
          }
        } catch (err) {
          console.error("Inventory update failed for", i.sku, err);
        }
      }

      return new Response(JSON.stringify({ ok: true, orderId: created._id }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    } catch (err) {
      console.error("Webhook handler error:", err);
      return new Response("Webhook handler failed", { status: 500 });
    }
  }

  return new Response("ok");
}
