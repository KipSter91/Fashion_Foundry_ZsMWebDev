"use client";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/utils/formatPrice";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useUser, SignInButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const { items, updateQuantity, remove, clear, getTotalPrice, getTotalItems } =
    useCart();
  const { isSignedIn } = useUser();
  const total = getTotalPrice();
  const totalItems = getTotalItems();

  if (items.length === 0) {
    return (
      <Container>
        <div className="py-12 text-center">
          <h1 className="text-2xl font-semibold mb-4">Your Cart</h1>
          <p
            className="text-lg mb-6"
            style={{ color: "var(--muted)" }}>
            Your cart is empty
          </p>
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </Container>
    );
  }

  const handleCheckout = async () => {
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items }),
      });

      const { sessionId } = await response.json();

      if (sessionId) {
        // Redirect to Stripe Checkout
        const stripe = (await import("@stripe/stripe-js")).loadStripe(
          process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
        );
        const stripeInstance = await stripe;
        stripeInstance?.redirectToCheckout({ sessionId });
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Failed to proceed to checkout. Please try again.");
    }
  };

  return (
    <Container>
      <div className="py-12">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">
            Your Cart ({totalItems} items)
          </h1>
          <Button
            variant="secondary"
            onClick={clear}
            className="text-sm">
            Clear Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId || item.sku}
                className="flex gap-4 p-4 rounded-lg border"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface)",
                }}>
                {/* Product Image */}
                {item.imageUrl && (
                  <div className="w-20 h-20 flex-shrink-0">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover rounded"
                    />
                  </div>
                )}

                {/* Product Details */}
                <div className="flex-1">
                  <Link href={`/products/${item.slug}`}>
                    <h3
                      className="font-medium hover:underline"
                      style={{ color: "var(--fg)" }}>
                      {item.title}
                    </h3>
                  </Link>
                  <p
                    className="text-sm mt-1"
                    style={{ color: "var(--muted)" }}>
                    SKU: {item.displaySku || item.sku}
                  </p>
                  <p className="font-semibold mt-2">
                    {formatPrice(item.price)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateQuantity(item.productId || item.sku, item.qty - 1)
                    }
                    className="w-8 h-8 rounded border flex items-center justify-center hover:bg-gray-100"
                    style={{ borderColor: "var(--border)" }}>
                    −
                  </button>
                  <span className="w-12 text-center font-medium">
                    {item.qty}
                  </span>
                  <button
                    onClick={() =>
                      updateQuantity(item.productId || item.sku, item.qty + 1)
                    }
                    disabled={
                      item.inventory ? item.qty >= item.inventory : false
                    }
                    className="w-8 h-8 rounded border flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                    style={{ borderColor: "var(--border)" }}>
                    +
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => remove(item.productId || item.sku)}
                  className="text-sm px-2 py-1 rounded hover:bg-red-100 text-red-600">
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div
              className="p-6 rounded-lg border sticky top-4"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
              }}>
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="font-medium">{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
              </div>

              <div
                className="border-t pt-4 mb-6"
                style={{ borderColor: "var(--border)" }}>
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {/* Checkout Button - Requires Authentication */}
              {isSignedIn ? (
                <Button
                  onClick={handleCheckout}
                  className="w-full mb-4">
                  Proceed to Checkout
                </Button>
              ) : (
                <SignInButton mode="modal">
                  <Button className="w-full mb-4">Sign In to Checkout</Button>
                </SignInButton>
              )}

              <Link
                href="/products"
                className="block">
                <Button
                  variant="secondary"
                  className="w-full">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
