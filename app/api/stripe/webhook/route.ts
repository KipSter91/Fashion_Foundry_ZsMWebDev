import { NextRequest } from "next/server";
import Stripe from "stripe";
import { getSanityWriteClient } from "@/lib/sanity/client";

// Unified Stripe webhook endpoint.
// Responsibilities:
//  - Verify signature
//  - Idempotent order creation (checkout.session.completed)
//  - Reconstruct items from expanded line_items (no need for cart_items metadata)
//  - Apply coupon metadata fields if present
export async function POST(req: NextRequest) {
  console.log("🔥 WEBHOOK HIT - START"); // Debug log at the very beginning
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !webhookSecret) {
    console.log("🔥 WEBHOOK - Missing config");
    return new Response("Missing webhook config", { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-07-30.basil", // Keep current version for now
  });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    console.log(
      `[stripe-webhook] ✅ Event received: ${event.type} | ID: ${event.id}`
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Invalid signature";
    console.error("[stripe-webhook] ❌ signature verification failed", msg);
    return new Response(`Webhook Error: ${msg}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const baseSession = event.data.object as Stripe.Checkout.Session;
    console.log(
      `[stripe-webhook] 🛒 Processing checkout session: ${baseSession.id}`
    );
    try {
      const sanity = getSanityWriteClient();
      if (!sanity) return new Response("Sanity unavailable", { status: 500 });

      // Idempotency by stripeSessionId
      const existing = await sanity.fetch(
        `*[_type == "order" && stripeSessionId == $sid][0]{ _id }`,
        { sid: baseSession.id }
      );
      if (existing?._id) {
        console.log(
          `[stripe-webhook] ⚠️ Order already exists for session ${baseSession.id}, skipping`
        );
        return new Response("ok");
      }

      // Retrieve expanded session to access line_items + product metadata
      const session = await stripe.checkout.sessions.retrieve(baseSession.id, {
        expand: ["line_items", "line_items.data.price.product"],
      });

      const lineItems = (session.line_items?.data || []) as Stripe.LineItem[];
      console.log(`[stripe-webhook] 📦 Found ${lineItems.length} line items`);

      const items = lineItems
        .map((line) => {
          const prod = line.price?.product as Stripe.Product | null;
          const md = (prod?.metadata || {}) as Record<string, string>;
          return {
            sku: md.sku || prod?.id || "",
            // productId was set in product_data.metadata at checkout creation
            productId: md.productId || undefined,
            displaySku: md.displaySku || undefined,
            title: prod?.name || line.description || md.sku || "Item",
            price: line.price?.unit_amount || 0,
            qty: line.quantity || 1,
            imageUrl:
              Array.isArray(prod?.images) && prod.images.length > 0
                ? prod.images[0]
                : undefined,
          };
        })
        .filter((i) => i.sku);

      console.log(
        `[stripe-webhook] 🏷️ Processed ${items.length} valid items:`,
        items.map((i) => `${i.sku} (qty: ${i.qty})`)
      );

      const meta = session.metadata || {};
      const orderDoc = {
        _type: "order",
        userId: meta.user_id || meta.userId || undefined,
        stripeSessionId: session.id,
        paymentIntentId: session.payment_intent,
        status: "completed",
        total: session.amount_total || 0,
        currency: session.currency || "eur",
        customerEmail:
          session.customer_details?.email || meta.user_email || undefined,
        customerName:
          session.customer_details?.name || meta.user_name || undefined,
        couponCode: meta.coupon_used || undefined,
        couponValid:
          meta.coupon_valid === "true" || meta.couponValid === "true" || false,
        discountPercent: meta.discount_percent
          ? Number(meta.discount_percent)
          : undefined,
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

      const created = await sanity.create(orderDoc);
      console.log(
        `[stripe-webhook] ✅ Order created successfully: ${created._id}`
      );

      // Decrement inventory (best-effort)
      console.log(
        `[stripe-webhook] 📉 Starting inventory updates for ${items.length} items`
      );
      for (const it of items) {
        try {
          const product = it.productId
            ? await sanity.fetch(
                `*[_type == "product" && _id == $id][0]{ _id, inventory }`,
                { id: it.productId }
              )
            : await sanity.fetch(
                `*[_type == "product" && sku == $sku][0]{ _id, inventory }`,
                { sku: it.sku }
              );
          if (product && typeof product.inventory === "number") {
            const newInv = Math.max(0, product.inventory - it.qty);
            await sanity.patch(product._id).set({ inventory: newInv }).commit();
            console.log(
              `[stripe-webhook] 📦 Updated inventory for ${it.sku}: ${product.inventory} → ${newInv}`
            );
          } else {
            console.log(
              `[stripe-webhook] ⚠️ Product not found or no inventory field: ${it.sku}`
            );
          }
        } catch (e) {
          console.error(
            `[stripe-webhook] ❌ Inventory update failed for ${it.sku}:`,
            e
          );
        }
      }

      console.log(
        `[stripe-webhook] 🎉 Webhook processing completed successfully for session ${session.id}`
      );
      return new Response(JSON.stringify({ ok: true, orderId: created._id }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    } catch (err) {
      console.error(
        `[stripe-webhook] ❌ Handler error for session ${baseSession.id}:`,
        err
      );
      return new Response("Webhook handler failed", { status: 500 });
    }
  } else {
    console.log(
      `[stripe-webhook] ℹ️ Unhandled event type: ${event.type} (acknowledged)`
    );
  }

  // Acknowledge unhandled events to prevent Stripe retries
  console.log("🔥 WEBHOOK - END"); // Debug log at the very end
  return new Response("ok");
}
