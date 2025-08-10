import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import Stripe from "stripe";
import { getSanityClient } from "@/lib/sanity/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

interface CheckoutItem {
  sku: string;
  title: string;
  price: number;
  qty: number;
  imageUrl?: string;
  productId?: string;
  displaySku?: string;
}

export async function POST(req: NextRequest) {
  try {
    // Get authenticated user
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { items, coupon }: { items: CheckoutItem[]; coupon?: string } =
      await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items provided" }, { status: 400 });
    }

    // Rebuild line items securely from Sanity (ignore client-provided price/title)
    const ids = Array.from(
      new Set(
        (items || [])
          .map((i) => (i.productId ? String(i.productId) : ""))
          .filter(Boolean)
      )
    );
    const skus = Array.from(
      new Set(
        (items || []).map((i) => (i.sku ? String(i.sku) : "")).filter(Boolean)
      )
    );
    const sanity = getSanityClient();
    if (!sanity) {
      return NextResponse.json(
        { error: "Sanity not configured" },
        { status: 500 }
      );
    }
    const productDocs = (await sanity.fetch(
      `*[_type == "product" && !(_id in path('drafts.**')) && ((count($ids) > 0 && _id in $ids) || (count($skus) > 0 && defined(sku) && sku in $skus))]{
        _id,
        sku,
        title,
        price,
        inventory,
        active,
        slug,
        "imageUrl": coalesce(mainImage.asset->url, images[0].asset->url)
      }`,
      { ids, skus }
    )) as Array<{
      _id: string;
      sku?: string;
      title?: string;
      price?: number;
      inventory?: number;
      active?: boolean;
      slug?: { current: string } | string;
      imageUrl?: string;
    }>;
    const byId = new Map(productDocs.map((p) => [p._id, p]));
    const bySku = new Map(
      productDocs.filter((p) => p.sku).map((p) => [p.sku as string, p])
    );
    const lineItems = [] as Stripe.Checkout.SessionCreateParams.LineItem[];
    for (const it of items) {
      const doc = (it.productId && byId.get(it.productId)) || bySku.get(it.sku);
      if (!doc) continue;
      const active = typeof doc.active === "boolean" ? doc.active : true;
      const inventory =
        typeof doc.inventory === "number"
          ? Math.max(0, doc.inventory)
          : undefined;
      const basePrice =
        typeof doc.price === "number" ? Math.round(doc.price * 100) : undefined;
      if (!active || !basePrice) continue;
      const qty = Math.max(
        1,
        Math.min(
          it.qty || 1,
          typeof inventory === "number" ? inventory : it.qty || 1
        )
      );
      if (qty <= 0) continue;
      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: doc.title || it.title || it.sku,
            images: doc.imageUrl
              ? [doc.imageUrl]
              : it.imageUrl
                ? [it.imageUrl]
                : undefined,
            metadata: {
              sku: it.sku,
              productId: it.productId || doc._id,
              displaySku: it.displaySku || it.sku || "",
            },
          },
          unit_amount: basePrice,
        },
        quantity: qty,
      });
    }
    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: "No purchasable items" },
        { status: 400 }
      );
    }

    // Lookup Clerk user to prefill and resolve Stripe Customer (reuse by email/name)
    const cu = await currentUser();
    const email =
      cu?.primaryEmailAddress?.emailAddress ||
      cu?.emailAddresses?.[0]?.emailAddress ||
      undefined;
    const fullName =
      (cu?.firstName || cu?.lastName
        ? [cu?.firstName, cu?.lastName].filter(Boolean).join(" ")
        : cu?.fullName) || undefined;

    let stripeCustomerId: string | undefined;
    const norm = (s?: string | null) => (s ? s.trim().toLowerCase() : "");
    if (email) {
      const list = await stripe.customers.list({ email, limit: 10 });
      const matchedByName = list.data.find(
        (c) => norm(c.name) === norm(fullName)
      );
      const reuse = matchedByName || list.data[0];
      if (reuse) {
        stripeCustomerId = reuse.id;
      } else {
        const created = await stripe.customers.create({
          email,
          name: fullName,
        });
        stripeCustomerId = created.id;
      }
    }

    // Validate optional coupon against active Sale Banner (no Stripe discounts applied)
    let couponUsed: string | undefined;
    let couponValid = false;
    let discountPercent: number | undefined;
    let promotionCodeId: string | undefined;
    if (coupon) {
      try {
        const sanity = getSanityClient();
        if (sanity) {
          const now = new Date().toISOString();
          const banner = await sanity.fetch<{
            couponCode?: string;
            discountPercent?: number;
          } | null>(
            `*[_type == "saleBanner" && active == true && (!defined(startsAt) || startsAt <= $now) && (!defined(endsAt) || endsAt >= $now)][0]{ couponCode, discountPercent }`,
            { now }
          );
          if (
            banner?.couponCode &&
            coupon.trim().toLowerCase() ===
              banner.couponCode.trim().toLowerCase()
          ) {
            couponUsed = banner.couponCode;
            couponValid = true;
            discountPercent =
              typeof banner.discountPercent === "number"
                ? banner.discountPercent
                : undefined;
          }
        }
      } catch {
        // ignore validation errors and proceed without applying Stripe discounts
      }
    }

    // Create Stripe checkout session
    // If coupon validated, try to attach a Stripe Promotion Code so discount shows in Checkout
    if (couponValid && couponUsed && typeof discountPercent === "number") {
      try {
        const existing = await stripe.promotionCodes.list({
          code: couponUsed,
          active: true,
          limit: 1,
        });
        const promo = existing.data[0];
        if (promo) {
          promotionCodeId = promo.id;
        } else {
          // Create a one-time percent coupon and a promotion code with the provided string code
          const createdCoupon = await stripe.coupons.create({
            percent_off: discountPercent,
            duration: "once",
            name: `Sale ${discountPercent}%`,
          });
          const createdPromo = await stripe.promotionCodes.create({
            coupon: createdCoupon.id,
            code: couponUsed,
            active: true,
          });
          promotionCodeId = createdPromo.id;
        }
      } catch (e) {
        // If anything fails, we proceed without attaching a Stripe discount
        console.warn("Stripe promotion code attach failed", e);
      }
    }

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      // payment_method_types is optional with modern API versions; Stripe will infer supported methods
      line_items: lineItems,
      mode: "payment",
      // Reuse the same Stripe Customer for this user (found/created above)
      customer: stripeCustomerId,
      // Prefill if we didn't resolve a customer (rare when no email)
      customer_email: stripeCustomerId ? undefined : email,
      billing_address_collection: "auto",
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: ["NL", "DE", "HU", "GB", "US"],
      },
      success_url: `${req.nextUrl.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.nextUrl.origin}/cart`,
      // Apply validated promotion code if available; otherwise allow entering codes
      ...(promotionCodeId
        ? { discounts: [{ promotion_code: promotionCodeId }] }
        : {}),
      metadata: {
        // Store user and cart data for webhook processing
        user_id: userId,
        user_email: email || "",
        user_name: fullName || "",
        coupon_used: couponUsed || "",
        coupon_valid: couponValid ? "true" : "false",
        discount_percent:
          typeof discountPercent === "number" ? String(discountPercent) : "",
      },
    };

    const session = await stripe.checkout.sessions.create(sessionParams);

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
