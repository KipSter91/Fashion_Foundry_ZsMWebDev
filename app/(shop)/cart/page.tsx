"use client";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/utils/formatPrice";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useUser, SignInButton } from "@clerk/nextjs";
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLiveCart } from "@/lib/hooks/useLiveCart";
import { ShoppingCart, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";

// banner type is provided by useLiveCart

export default function CartPage() {
  const {
    items,
    updateQuantity,
    remove,
    clear,
    getTotalPrice,
    getTotalItems,
    coupon,
    setCoupon,
  } = useCart();
  const { isSignedIn } = useUser();
  const total = getTotalPrice();
  const totalItems = getTotalItems();

  // Banner/coupon state
  const { banner } = useLiveCart();
  const [couponInput, setCouponInput] = useState(coupon ?? "");

  const discountAmount = useMemo(() => {
    if (!banner?.active || !banner.couponCode || !banner.discountPercent)
      return 0;
    if (!coupon) return 0;
    const match =
      coupon.trim().toLowerCase() === banner.couponCode.trim().toLowerCase();
    if (!match) return 0;
    return Math.round((total * banner.discountPercent) / 100);
  }, [banner, coupon, total]);

  const grandTotal = Math.max(0, total - discountAmount);

  if (items.length === 0) {
    return (
      <Container>
        <div className="py-16 text-center">
          <div
            className="mx-auto w-24 h-24 mb-8 rounded-full flex items-center justify-center"
            style={{
              background: "color-mix(in oklab, var(--accent) 10%, transparent)",
            }}>
            <ShoppingCart
              size={40}
              className="opacity-60"
              style={{ color: "var(--accent)" }}
            />
          </div>

          <h1 className="text-2xl font-semibold mb-3">Your Cart is Empty</h1>
          <p
            className="text-lg mb-8 max-w-md mx-auto"
            style={{ color: "var(--muted)" }}>
            Looks like you haven&apos;t added any items to your cart yet. Start
            exploring our amazing products!
          </p>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}>
            <Link href="/products">
              <Button className="inline-flex items-center gap-2 px-6 py-3 text-base">
                <ShoppingBag size={18} />
                Start Shopping
              </Button>
            </Link>
          </motion.div>
        </div>
      </Container>
    );
  }

  const handleCheckout = async () => {
    try {
      // Validate cart against backend first to ensure inventory/price are up-to-date
      const validateRes = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (validateRes.ok) {
        type Update = Partial<{
          productId: string;
          sku: string;
          title: string;
          price: number;
          inventory: number;
          active: boolean;
          slug: string;
          imageUrl: string;
        }>;
        const data = (await validateRes.json()) as { updates?: Update[] };
        if (Array.isArray(data.updates) && data.updates.length) {
          // Opportunistically reconcile on the client before proceeding
          const state = useCart.getState() as {
            reconcileMany?: (
              updates: Array<{
                productId?: string;
                sku?: string;
                title?: string;
                price?: number;
                inventory?: number;
                active?: boolean;
                slug?: string;
                imageUrl?: string;
              }>
            ) => void;
          };
          if (typeof state.reconcileMany === "function") {
            state.reconcileMany(data.updates);
          }
        }
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items, coupon: coupon || undefined }),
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
            {items.map((item, idx) => (
              <div
                key={`${item.productId ?? ""}:${item.sku ?? ""}:${idx}`}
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
                {banner?.active && (
                  <div className="pt-2">
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={
                          banner.couponCode
                            ? `Coupon code (hint: ${banner.couponCode})`
                            : "Coupon code"
                        }
                        className="flex-1 rounded border px-3 py-2 text-sm"
                        style={{
                          borderColor: "var(--border)",
                          background: "var(--surface)",
                          color: "var(--fg)",
                        }}
                      />
                      {coupon ? (
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setCoupon(undefined);
                            setCouponInput("");
                          }}
                          className="text-sm">
                          Remove
                        </Button>
                      ) : (
                        <Button
                          onClick={() => setCoupon(couponInput.trim())}
                          className="text-sm">
                          Apply
                        </Button>
                      )}
                    </div>
                    {coupon && discountAmount > 0 ? (
                      <p className="text-green-600 text-sm mt-2">
                        Discount applied: -{formatPrice(discountAmount)}
                      </p>
                    ) : coupon && discountAmount === 0 ? (
                      <p className="text-red-600 text-sm mt-2">
                        Invalid or inactive coupon
                      </p>
                    ) : null}
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
              </div>

              <div
                className="border-t pt-4 mb-6"
                style={{ borderColor: "var(--border)" }}>
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(grandTotal)}</span>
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
