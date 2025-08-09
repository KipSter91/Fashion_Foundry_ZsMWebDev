"use client";
import { useCart } from "@/store/cart";

export default function CheckoutPage() {
  const { items } = useCart();
  const disabled = items.length === 0;

  const startCheckout = async () => {
    const res = await fetch("/api/checkout/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({
          name: i.title,
          amount: i.price,
          quantity: i.qty,
        })),
      }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="mt-2 text-neutral-600">Proceed to Stripe Checkout.</p>
      <button
        disabled={disabled}
        onClick={startCheckout}
        className="mt-6 rounded-md bg-black text-white px-4 py-2 disabled:opacity-50">
        Continue to payment
      </button>
    </section>
  );
}
