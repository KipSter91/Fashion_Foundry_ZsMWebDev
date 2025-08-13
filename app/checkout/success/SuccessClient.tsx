"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  Package2,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import { useState } from "react";

export default function SuccessClient({ sessionId }: { sessionId?: string }) {
  const { clear } = useCart();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Clear cart after successful payment
    // Order creation is handled by Stripe webhook automatically
    clear();
  }, [clear]);

  const copyOrderId = async () => {
    if (sessionId) {
      await navigator.clipboard.writeText(sessionId.slice(-8));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="min-h-screen py-12"
      style={{ background: "var(--bg)" }}>
      <Container>
        <motion.div
          className="max-w-lg mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}>
          {/* Success Icon */}
          <motion.div
            className="text-center mb-8"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              delay: 0.2,
              type: "spring",
              stiffness: 300,
              damping: 20,
            }}>
            <motion.div
              className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{
                background: "color-mix(in oklab, #10b981 15%, transparent)",
              }}
              whileHover={{ scale: 1.1 }}>
              <CheckCircle2
                size={36}
                color="#10b981"
              />
            </motion.div>

            <motion.h1
              className="text-3xl font-bold mb-3"
              style={{ color: "var(--fg)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}>
              Payment Successful!
            </motion.h1>

            <motion.p
              className="text-lg"
              style={{ color: "var(--muted)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}>
              Thank you for your order. You will receive a confirmation email
              shortly.
            </motion.p>
          </motion.div>

          {/* Order ID Card */}
          {sessionId && (
            <motion.div
              className="p-6 rounded-xl border mb-8"
              style={{
                background: "var(--card)",
                borderColor: "var(--border)",
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              whileHover={{ y: -2, scale: 1.01 }}>
              <motion.div
                className="flex items-center justify-between p-3 rounded-lg"
                style={{ background: "var(--surface)" }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}>
                <div>
                  <div
                    className="text-sm mb-1"
                    style={{ color: "var(--muted)" }}>
                    Order ID
                  </div>
                  <div
                    className="font-mono font-bold text-lg"
                    style={{ color: "var(--fg)" }}>
                    #{sessionId.slice(-8)}
                  </div>
                </div>
                <motion.button
                  onClick={copyOrderId}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm"
                  style={{
                    borderColor: "var(--border)",
                    background: copied
                      ? "color-mix(in oklab, #10b981 15%, transparent)"
                      : "transparent",
                    color: copied ? "#10b981" : "var(--muted)",
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}>
                  <Copy size={16} />
                  {copied ? "Copied!" : "Copy"}
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {/* Action Buttons (cart-style + icons) */}
          <motion.div
            key="success-actions"
            className="mt-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}>
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="mb-3">
              <Button
                href="/profile"
                size="lg"
                className="w-full justify-center gap-2">
                <Package2 size={18} /> View Order History{" "}
                <ArrowRight size={18} />
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}>
              <Button
                href="/products"
                variant="secondary"
                size="lg"
                className="w-full justify-center gap-2">
                <ShoppingBag size={18} /> Continue Shopping{" "}
                <ArrowRight size={18} />
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </Container>
    </div>
  );
}
