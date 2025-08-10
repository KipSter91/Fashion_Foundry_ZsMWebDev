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

    // Create line items for Stripe
    const lineItems = items.map((item) => ({
      price_data: {
        currency: "eur",
        product_data: {
          name: item.title,
          images: item.imageUrl ? [item.imageUrl] : undefined,
          metadata: {
            sku: item.sku,
            productId: item.productId || "",
            displaySku: item.displaySku || "",
          },
        },
        unit_amount: item.price, // Price already in cents
      },
      quantity: item.qty,
    }));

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
    const session = await stripe.checkout.sessions.create({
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
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
