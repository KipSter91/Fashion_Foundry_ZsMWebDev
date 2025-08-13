"use client";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/utils/formatPrice";
import { Container } from "@/components/ui/Container";
import { useUser, SignInButton } from "@clerk/nextjs";
import { useMemo, useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLiveCart } from "@/lib/hooks/useLiveCart";
import {
  ShoppingCart,
  ShoppingBag,
  Trash2,
  CreditCard,
  LogIn,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

// Animated counting price component
function AnimatedPrice({
  price,
  className = "",
  style = {},
}: {
  price: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const [displayPrice, setDisplayPrice] = useState(price);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Töröljük az előző animációt
    if (animationRef.current) {
      clearTimeout(animationRef.current);
    }

    if (price !== displayPrice) {
      setIsAnimating(true);

      const startPrice = displayPrice;
      const difference = price - startPrice;
      const duration = 120;
      const steps = 8;

      let stepIndex = 0;

      const animate = () => {
        stepIndex++;
        const progress = stepIndex / steps;

        if (progress >= 1) {
          setDisplayPrice(price);
          setIsAnimating(false);
          animationRef.current = null;
          return;
        }

        const easeProgress = 1 - Math.pow(1 - progress, 1.5);
        const currentPrice = startPrice + difference * easeProgress;
        setDisplayPrice(Math.round(currentPrice));

        animationRef.current = setTimeout(animate, duration / steps);
      };

      animationRef.current = setTimeout(animate, duration / steps);
    }

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [price, displayPrice]);

  return (
    <motion.span
      className={className}
      style={style}
      animate={{
        scale: isAnimating ? 1.02 : 1,
      }}
      transition={{
        duration: 0.12,
        ease: "easeOut",
      }}>
      {formatPrice(displayPrice)}
    </motion.span>
  );
}

// Animated counter for quantities
function AnimatedCounter({
  count,
  className = "",
}: {
  count: number;
  className?: string;
}) {
  const [displayCount, setDisplayCount] = useState(count);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Töröljük az előző animációt
    if (animationRef.current) {
      clearTimeout(animationRef.current);
    }

    if (count !== displayCount) {
      setIsAnimating(true);

      const startCount = displayCount;
      const difference = count - startCount;
      const steps = Math.min(Math.abs(difference), 4);
      const duration = 80;

      let stepIndex = 0;

      const animate = () => {
        stepIndex++;
        const progress = stepIndex / steps;

        if (progress >= 1) {
          setDisplayCount(count);
          setIsAnimating(false);
          animationRef.current = null;
          return;
        }

        const currentCount = startCount + Math.round(difference * progress);
        setDisplayCount(currentCount);

        animationRef.current = setTimeout(animate, duration / steps);
      };

      animationRef.current = setTimeout(animate, duration / steps);
    }

    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [count, displayCount]);

  return (
    <motion.span
      className={className}
      animate={{
        scale: isAnimating ? 1.05 : 1,
      }}
      transition={{
        duration: 0.08,
        ease: "easeOut",
      }}>
      {displayCount}
    </motion.span>
  );
}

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
  const [isPageLoaded, setIsPageLoaded] = useState(false);

  // Biztosítjuk, hogy az animációk megfelelően működjenek refresh után
  useEffect(() => {
    setIsPageLoaded(true);
  }, []);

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
        <motion.div
          key="empty-cart"
          className="py-20 text-center max-w-lg mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: isPageLoaded ? 1 : 0, y: isPageLoaded ? 0 : 30 }}
          transition={{ duration: 0.6 }}>
          <motion.div
            key="empty-cart-icon"
            className="mx-auto w-20 h-20 mb-6 rounded-full flex items-center justify-center"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            whileHover={{ scale: 1.1, rotate: 5 }}>
            <ShoppingCart
              size={32}
              style={{ color: "var(--muted)" }}
            />
          </motion.div>

          <motion.h1
            key="empty-cart-title"
            className="text-2xl font-bold mb-3"
            style={{ color: "var(--fg)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}>
            Your Cart is Empty
          </motion.h1>
          <motion.p
            key="empty-cart-text"
            className="text-base mb-8"
            style={{ color: "var(--muted)" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}>
            Ready to discover amazing accessories? Start shopping now!
          </motion.p>

          <motion.div
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="mb-3">
            <Button
              href="/products"
              size="lg"
              className="justify-center">
              <ShoppingBag size={18} /> Start Shopping
            </Button>
          </motion.div>
        </motion.div>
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
      <motion.div
        key="cart-main"
        className="py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: isPageLoaded ? 1 : 0 }}
        transition={{ duration: 0.5 }}>
        <motion.div
          key="cart-header"
          className="flex items-center justify-between mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}>
          <div>
            <motion.h1
              className="text-2xl font-bold mb-1"
              style={{ color: "var(--fg)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}>
              Shopping Cart
            </motion.h1>
            <motion.p
              style={{ color: "var(--muted)" }}
              className="text-sm"
              key={totalItems}
              initial={{ scale: 1.1, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}>
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}>
            <Button
              onClick={clear}
              variant="secondary"
              size="sm"
              aria-label="Clear cart"
              title="Clear cart"
              className="rounded-full w-9 h-9 p-0 flex items-center justify-center">
              <Trash2 size={16} />
              <span className="sr-only">Clear cart</span>
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 xl:grid-cols-3 gap-8"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}>
          {/* Cart Items */}
          <div className="xl:col-span-2">
            <div className="space-y-4">
              {items.map((item, idx) => (
                <motion.div
                  key={`${item.productId ?? ""}:${item.sku ?? ""}:${idx}`}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ delay: 0.05 * idx, duration: 0.4 }}
                  layout
                  className="group"
                  whileHover={{ y: -3, scale: 1.01 }}>
                  <div
                    className="flex gap-4 p-4 rounded-xl border transition-all duration-300 group-hover:shadow-md"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--card)",
                    }}>
                    {/* Product Image */}
                    {item.imageUrl && (
                      <div className="w-20 h-20 flex-shrink-0 relative overflow-hidden rounded-lg bg-white">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.3 }}
                          className="w-full h-full flex items-center justify-center">
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            width={80}
                            height={80}
                            className="max-w-full max-h-full object-contain"
                          />
                        </motion.div>
                      </div>
                    )}

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${item.slug}`}>
                        <h3
                          className="font-medium text-base hover:underline truncate transition-all duration-200"
                          style={{ color: "var(--fg)" }}>
                          {item.title}
                        </h3>
                      </Link>
                      <p
                        className="text-xs mt-1"
                        style={{ color: "var(--muted)" }}>
                        SKU: {item.displaySku || item.sku}
                      </p>
                      <p
                        className="font-bold text-base mt-1"
                        style={{ color: "var(--accent)" }}>
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    {/* Quantity & Actions */}
                    <div className="flex flex-col items-end justify-between gap-2">
                      {/* Quantity Controls */}
                      <div
                        className="flex items-center gap-1 rounded-lg p-1"
                        style={{
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                        }}>
                        <motion.button
                          onClick={() =>
                            updateQuantity(
                              item.productId || item.sku,
                              item.qty - 1
                            )
                          }
                          className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold transition-all duration-200"
                          style={{ color: "var(--muted)" }}
                          whileHover={{
                            scale: 1.1,
                            backgroundColor:
                              "color-mix(in oklab, var(--accent) 10%, transparent)",
                            color: "var(--accent)",
                          }}
                          whileTap={{ scale: 0.9 }}>
                          −
                        </motion.button>
                        <motion.span
                          className="w-8 text-center font-medium text-sm"
                          key={item.qty}
                          initial={{ scale: 1.3, opacity: 0.6 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}>
                          {item.qty}
                        </motion.span>
                        <motion.button
                          onClick={() =>
                            updateQuantity(
                              item.productId || item.sku,
                              item.qty + 1
                            )
                          }
                          disabled={
                            item.inventory ? item.qty >= item.inventory : false
                          }
                          className="w-7 h-7 rounded flex items-center justify-center text-sm font-bold transition-all duration-200 disabled:opacity-50"
                          style={{ color: "var(--muted)" }}
                          whileHover={{
                            scale: 1.1,
                            backgroundColor:
                              "color-mix(in oklab, var(--accent) 10%, transparent)",
                            color: "var(--accent)",
                          }}
                          whileTap={{ scale: 0.9 }}>
                          +
                        </motion.button>
                      </div>

                      {/* Remove Button */}
                      <motion.button
                        onClick={() => remove(item.productId || item.sku)}
                        aria-label="Remove item"
                        title="Remove item"
                        className="w-7 h-7 rounded flex items-center justify-center transition-all duration-200"
                        style={{ color: "var(--muted)" }}
                        whileHover={{
                          scale: 1.15,
                          backgroundColor: "#fee2e2",
                          color: "#dc2626",
                        }}
                        whileTap={{ scale: 0.9 }}>
                        <Trash2 size={14} />
                        <span className="sr-only">Remove</span>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <motion.div
            className="xl:col-span-1"
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}>
            <div
              className="p-6 rounded-xl border sticky top-4"
              style={{
                borderColor: "var(--border)",
                background: "var(--card)",
              }}>
              <h2
                className="text-xl font-bold mb-6"
                style={{ color: "var(--fg)" }}>
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <motion.div
                  className="flex justify-between items-center"
                  layout>
                  <motion.span
                    style={{ color: "var(--muted)" }}
                    key={totalItems}
                    initial={{ opacity: 0.7 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}>
                    Subtotal (
                    <AnimatedCounter
                      count={totalItems}
                      className="inline"
                    />{" "}
                    {totalItems === 1 ? "item" : "items"})
                  </motion.span>
                  <AnimatedPrice
                    price={total}
                    className="font-medium"
                  />
                </motion.div>

                {banner?.active && (
                  <motion.div
                    className="pt-3 border-t"
                    style={{ borderColor: "var(--border)" }}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    transition={{ duration: 0.4 }}>
                    <div className="flex gap-2 mb-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={
                          banner.couponCode
                            ? `Try: ${banner.couponCode}`
                            : "Coupon code"
                        }
                        className="flex-1 rounded-lg border px-3 py-2 text-sm transition-all focus:ring-2 focus:ring-opacity-20"
                        style={{
                          borderColor: "var(--border)",
                          background: "var(--surface)",
                          color: "var(--fg)",
                        }}
                      />
                      {coupon ? (
                        <motion.div
                          whileHover={{ scale: 1.05, y: -1 }}
                          whileTap={{ scale: 0.95 }}>
                          <Button
                            onClick={() => {
                              setCoupon(undefined);
                              setCouponInput("");
                            }}
                            variant="secondary"
                            size="sm">
                            Remove
                          </Button>
                        </motion.div>
                      ) : (
                        <motion.div
                          whileHover={{ scale: 1.05, y: -1 }}
                          whileTap={{ scale: 0.95 }}>
                          <Button
                            onClick={() => setCoupon(couponInput.trim())}
                            size="sm">
                            Apply
                          </Button>
                        </motion.div>
                      )}
                    </div>
                    {coupon && discountAmount > 0 ? (
                      <motion.p
                        className="text-green-600 text-sm font-medium"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}>
                        Discount applied: -
                        <AnimatedPrice price={discountAmount} />
                      </motion.p>
                    ) : coupon && discountAmount === 0 ? (
                      <motion.p
                        className="text-red-500 text-sm font-medium"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}>
                        ❌ Invalid or inactive coupon
                      </motion.p>
                    ) : null}
                  </motion.div>
                )}

                {discountAmount > 0 && (
                  <motion.div
                    className="flex justify-between items-center text-green-600"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}>
                    <span>Discount</span>
                    <span className="font-medium">
                      -<AnimatedPrice price={discountAmount} />
                    </span>
                  </motion.div>
                )}
              </div>

              <motion.div
                className="border-t pt-4 mb-6"
                style={{ borderColor: "var(--border)" }}
                layout>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Total</span>
                  <AnimatedPrice
                    price={grandTotal}
                    className="text-xl font-bold"
                    style={{ color: "var(--accent)" }}
                  />
                </div>
              </motion.div>

              {/* Checkout Button */}
              {isSignedIn ? (
                <motion.div
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="mb-3">
                  <Button
                    onClick={handleCheckout}
                    size="lg"
                    className="w-full justify-center gap-2">
                    <CreditCard size={18} /> Proceed to Checkout
                  </Button>
                </motion.div>
              ) : (
                <SignInButton mode="modal">
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="mb-3">
                    <Button
                      size="lg"
                      className="w-full justify-center gap-2">
                      <LogIn size={18} /> Sign In to Checkout
                    </Button>
                  </motion.div>
                </SignInButton>
              )}
              <motion.div
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}>
                <Button
                  href="/products"
                  variant="secondary"
                  size="lg"
                  className="w-full justify-center gap-2">
                  <ShoppingBag size={18} /> Continue Shopping
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </Container>
  );
}
