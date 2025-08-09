import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY missing");
  return new Stripe(key, { apiVersion: "2025-07-30.basil" });
}

export async function createCheckoutSession(input: {
  items: { name: string; amount: number; quantity: number }[];
  coupon?: string;
  userId?: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: input.items.map((i) => ({
      price_data: {
        currency: "eur",
        product_data: { name: i.name },
        unit_amount: i.amount,
      },
      quantity: i.quantity,
    })),
    discounts: input.coupon ? [{ coupon: input.coupon }] : undefined,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    metadata: { userId: input.userId || "" },
  });
  return session;
}
