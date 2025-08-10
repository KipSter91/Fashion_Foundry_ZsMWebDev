import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import Stripe from "stripe";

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

    const { items }: { items: CheckoutItem[] } = await req.json();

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

    // Lookup Clerk user to prefill customer details in Stripe
    // Prefill using Clerk's current user (no backend client required)
    const u = await currentUser();
    const email =
      u?.primaryEmailAddress?.emailAddress ||
      u?.emailAddresses?.[0]?.emailAddress;
    const fullName =
      u?.fullName || [u?.firstName, u?.lastName].filter(Boolean).join(" ");

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      // payment_method_types is optional with modern API versions; Stripe will infer supported methods
      line_items: lineItems,
      mode: "payment",
      // Prefill customer details so the user doesn't need to retype
      customer_email: email || undefined,
      customer_creation: "always",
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
