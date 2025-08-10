import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getSanityWriteClient } from "@/lib/sanity/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { session_id }: { session_id?: string } = await req.json();
    if (!session_id) {
      return NextResponse.json(
        { error: "Missing session_id" },
        { status: 400 }
      );
    }

    const sanity = getSanityWriteClient();
    if (!sanity) {
      return NextResponse.json(
        { error: "Sanity client unavailable" },
        { status: 500 }
      );
    }

    // Check if order already exists (idempotent)
    const existing = await sanity.fetch(
      `*[_type == "order" && stripeSessionId == $sid][0]{ _id }`,
      { sid: session_id }
    );
    if (existing?._id) {
      return NextResponse.json({
        ok: true,
        orderId: existing._id,
        already: true,
      });
    }

    // Fetch session with expanded details
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["payment_intent", "line_items", "line_items.data.price.product"],
    });

    const { user_id, user_email, user_name } = session.metadata || {};
    if (!user_id) {
      return NextResponse.json(
        { error: "Missing user_id in metadata" },
        { status: 400 }
      );
    }

    type CartItem = {
      sku: string;
      productId?: string;
      displaySku?: string;
      title: string;
      price: number;
      qty: number;
      imageUrl?: string;
    };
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

    const orderDoc = {
      _type: "order",
      userId: user_id,
      stripeSessionId: session.id,
      paymentIntentId:
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id,
      status:
        session.payment_status === "paid"
          ? "completed"
          : session.payment_status || "pending",
      total: session.amount_total || 0,
      currency: session.currency || "eur",
      customerEmail: session.customer_details?.email || user_email || undefined,
      customerName: session.customer_details?.name || user_name || undefined,
      couponCode: session.metadata?.coupon_used || "" || undefined,
      couponValid: session.metadata?.coupon_valid === "true",
      discountPercent: session.metadata?.discount_percent
        ? Number(session.metadata.discount_percent)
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
    };

    const created = await sanity.create(orderDoc);

    // Update inventory for each item if possible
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

    return NextResponse.json({ ok: true, orderId: created._id });
  } catch (err) {
    console.error("Order sync error:", err);
    return NextResponse.json(
      { error: "Failed to sync order" },
      { status: 500 }
    );
  }
}
