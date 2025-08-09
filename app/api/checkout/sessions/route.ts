import { NextRequest } from "next/server";
import { createCheckoutSession } from "@/lib/stripe/server";

export async function POST(req: NextRequest) {
  const { items, coupon, userId } = await req.json();
  // TODO: validate items and coupon against Sanity
  const urlBase = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const session = await createCheckoutSession({
    items,
    coupon,
    userId,
    successUrl: `${urlBase}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${urlBase}/cart`,
  });
  return Response.json({ url: session.url });
}
