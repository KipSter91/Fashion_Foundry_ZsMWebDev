"use client";
import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { Container } from "@/components/ui/Container";
import Link from "next/link";

export default function SuccessClient({ sessionId }: { sessionId?: string }) {
  const { clear } = useCart();
  useEffect(() => {
    async function syncAndClear() {
      if (sessionId) {
        try {
          await fetch("/api/orders/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: sessionId }),
          });
        } catch (e) {
          console.error("Order sync failed", e);
        }
      }
      clear();
    }
    syncAndClear();
  }, [clear, sessionId]);

  return (
    <Container>
      <div className="py-12 text-center">
        <div className="max-w-md mx-auto">
          <div
            className="w-16 h-16 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{ background: "var(--accent)" }}>
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1
            className="text-2xl font-semibold mb-4"
            style={{ color: "var(--fg)" }}>
            Payment Successful!
          </h1>

          <p
            className="mb-6"
            style={{ color: "var(--muted)" }}>
            Thank you for your order. You will receive a confirmation email
            shortly.
          </p>

          {sessionId && (
            <p
              className="text-sm mb-6"
              style={{ color: "var(--muted)" }}>
              Order ID: {sessionId.slice(-8)}
            </p>
          )}

          <div className="space-y-3">
            <Link
              href="/profile"
              className="block w-full py-3 px-6 rounded-md text-white font-medium transition-colors"
              style={{ background: "var(--accent)" }}>
              View Order History
            </Link>

            <Link
              href="/products"
              className="block w-full py-3 px-6 rounded-md font-medium transition-colors"
              style={{
                background: "var(--surface)",
                color: "var(--fg)",
              }}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
