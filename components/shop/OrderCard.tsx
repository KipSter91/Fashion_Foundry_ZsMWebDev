"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils/formatPrice";
import type { OrderDoc } from "@/lib/sanity/queries";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

type Props = {
  order: OrderDoc;
};

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, { bg: string; text: string }> = {
    completed: { bg: "#dcfce7", text: "#166534" },
    pending: { bg: "#fef3c7", text: "#92400e" },
    cancelled: { bg: "#fee2e2", text: "#dc2626" },
    refunded: { bg: "#dbeafe", text: "#1d4ed8" },
  };
  const colors = map[status] || { bg: "#f3f4f6", text: "#374151" };
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <motion.span
      className="text-xs font-medium px-2 py-1 rounded"
      style={{ backgroundColor: colors.bg, color: colors.text }}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}>
      {label}
    </motion.span>
  );
};

export function OrderCard({ order }: Props) {
  const [open, setOpen] = useState(false);
  const itemsCount = order.items.reduce(
    (sum, it) => sum + (it.quantity || 0),
    0
  );
  const currency = (order.currency || "EUR").toUpperCase();
  const subtotal = order.items.reduce(
    (sum, it) => sum + (it.price || 0) * (it.quantity || 0),
    0
  );
  const total = order.total || 0;
  const discountAmount = Math.max(0, subtotal - total);
  const hasDiscount = discountAmount > 0;

  return (
    <motion.div
      className="group p-6 rounded-xl border transition-all duration-300"
      style={{
        borderColor: "var(--border)",
        background: "var(--card)",
      }}
      whileHover={{ y: -3, scale: 1.01 }}
      layout>
      {/* Header */}
      <motion.div
        className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="text-sm"
            style={{ color: "var(--muted)" }}>
            Order
          </div>
          <motion.div
            className="font-mono text-sm rounded px-2 py-1"
            style={{
              background: "color-mix(in oklab, var(--fg) 6%, transparent)",
              color: "var(--fg)",
            }}
            whileHover={{ scale: 1.05 }}>
            #{order._id.slice(-8)}
          </motion.div>
          <StatusBadge status={order.status} />
        </div>
        <motion.div
          className="text-sm"
          style={{ color: "var(--muted)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}>
          {new Date(order.createdAt).toLocaleString()}
        </motion.div>
      </motion.div>

      {/* Summary */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}>
        <div className="flex items-center gap-2">
          <span
            className="text-sm"
            style={{ color: "var(--muted)" }}>
            Items
          </span>
          <motion.span
            className="font-semibold"
            style={{ color: "var(--fg)" }}
            whileHover={{ scale: 1.1 }}>
            {itemsCount}
          </motion.span>
        </div>
        <div className="sm:justify-self-center flex items-center gap-2">
          <span
            className="text-sm"
            style={{ color: "var(--muted)" }}>
            Customer
          </span>
          <span
            className="font-medium truncate max-w-[220px]"
            style={{ color: "var(--fg)" }}
            title={order.customerEmail || order.customerName || ""}>
            {order.customerName || order.customerEmail || "—"}
          </span>
        </div>
        <div className="sm:justify-self-end flex items-center gap-2">
          <span
            className="text-sm"
            style={{ color: "var(--muted)" }}>
            Total
          </span>
          <motion.span
            className="font-bold text-lg"
            style={{ color: "var(--accent)" }}
            whileHover={{ scale: 1.05 }}>
            {formatPrice(order.total, currency)}
          </motion.span>
        </div>
      </motion.div>

      {/* Thumbnails row */}
      {order.items?.length ? (
        <motion.div
          className="flex -space-x-2 overflow-hidden mb-4"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}>
          {order.items.slice(0, 6).map((it, idx) => (
            <motion.div
              key={`${it.sku || it.title}-${idx}`}
              className="inline-block h-12 w-12 rounded-lg overflow-hidden border-2 border-white bg-white"
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                delay: 0.3 + idx * 0.05,
                type: "spring",
                stiffness: 300,
              }}
              whileHover={{ scale: 1.1, zIndex: 10 }}>
              {it.imageUrl ? (
                <Image
                  src={it.imageUrl}
                  alt={it.title}
                  width={48}
                  height={48}
                  className="h-12 w-12 object-contain"
                />
              ) : (
                <div
                  className="h-12 w-12 flex items-center justify-center text-xs"
                  style={{
                    background:
                      "color-mix(in oklab, var(--fg) 6%, transparent)",
                    color: "var(--muted)",
                  }}>
                  {it.title?.charAt(0) || "?"}
                </div>
              )}
            </motion.div>
          ))}
          {order.items.length > 6 && (
            <motion.div
              className="inline-flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white text-xs font-medium"
              style={{
                background: "color-mix(in oklab, var(--fg) 6%, transparent)",
                color: "var(--fg)",
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6, type: "spring", stiffness: 300 }}
              whileHover={{ scale: 1.1 }}>
              +{order.items.length - 6}
            </motion.div>
          )}
        </motion.div>
      ) : null}

      {/* Actions */}
      <motion.div
        className="flex justify-between items-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}>
        <div
          className="text-xs flex items-center gap-3 flex-wrap"
          style={{ color: "var(--muted)" }}>
          <span>Currency: {currency}</span>
          {order.couponCode && (
            <motion.span
              className="inline-flex items-center gap-1 px-2 py-1 rounded border text-xs"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
                color: "var(--fg)",
              }}
              whileHover={{ scale: 1.05 }}>
              <span style={{ color: "var(--muted)" }}>Coupon</span>
              <span className="font-medium tracking-wide">
                {order.couponCode}
              </span>
              {order.discountPercent ? (
                <span style={{ color: "var(--muted)" }}>
                  ({order.discountPercent}% off)
                </span>
              ) : null}
            </motion.span>
          )}
        </div>
        <motion.div
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={`order-details-${order._id}`}
            className="gap-2">
            <span>{open ? "Hide details" : "View details"}</span>
            <motion.div
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.3 }}>
              <ChevronDown size={16} />
            </motion.div>
          </Button>
        </motion.div>
      </motion.div>

      {/* Details */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={`order-details-${order._id}`}
            className="mt-6 border-t pt-6"
            style={{ borderColor: "var(--border)" }}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}>
            <div className="space-y-4">
              {order.items.map((item, idx) => {
                const lineTotal = (item.price || 0) * (item.quantity || 0);
                return (
                  <motion.div
                    key={`${item.sku}-${idx}`}
                    className="flex items-center gap-4 p-3 rounded-lg"
                    style={{ background: "var(--surface)" }}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ scale: 1.02 }}>
                    <div
                      className="h-16 w-16 rounded-lg overflow-hidden border flex-shrink-0 bg-white"
                      style={{ borderColor: "var(--border)" }}>
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          width={64}
                          height={64}
                          className="h-16 w-16 object-contain"
                        />
                      ) : (
                        <div
                          className="h-16 w-16 flex items-center justify-center"
                          style={{
                            background:
                              "color-mix(in oklab, var(--fg) 6%, transparent)",
                          }}>
                          <span style={{ color: "var(--muted)" }}>
                            {item.title?.charAt(0) || "?"}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="font-medium truncate mb-1"
                        style={{ color: "var(--fg)" }}
                        title={item.title}>
                        {item.title}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "var(--muted)" }}>
                        SKU: {item.sku || "—"} • Qty: {item.quantity}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className="text-sm"
                        style={{ color: "var(--muted)" }}>
                        {formatPrice(item.price || 0, currency)} ×{" "}
                        {item.quantity}
                      </div>
                      <div
                        className="font-semibold"
                        style={{ color: "var(--fg)" }}>
                        {formatPrice(lineTotal, currency)}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Cost breakdown */}
            <motion.div
              className="mt-6 p-4 rounded-lg"
              style={{ background: "var(--surface)" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <div style={{ color: "var(--muted)" }}>Customer email</div>
                  <div
                    className="font-medium"
                    style={{ color: "var(--fg)" }}>
                    {order.customerEmail || "—"}
                  </div>
                </div>
                <div className="sm:text-right">
                  <div style={{ color: "var(--muted)" }}>Stripe session</div>
                  <div
                    className="font-mono text-xs truncate"
                    style={{ color: "var(--fg)" }}
                    title={order.stripeSessionId}>
                    {order.stripeSessionId || "—"}
                  </div>
                </div>
              </div>

              <div
                className="space-y-3 pt-4 border-t"
                style={{ borderColor: "var(--border)" }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--muted)" }}>Subtotal</span>
                  <span
                    className="font-medium"
                    style={{ color: "var(--fg)" }}>
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
                {hasDiscount && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: "var(--muted)" }}>
                      Discount
                      {order.couponCode
                        ? ` (${order.couponCode}${order.discountPercent ? ` · ${order.discountPercent}%` : ""})`
                        : ""}
                    </span>
                    <span className="font-medium text-green-600">
                      - {formatPrice(discountAmount, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--muted)" }}>Shipping</span>
                  <span
                    className="font-medium"
                    style={{ color: "var(--fg)" }}>
                    {formatPrice(0, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--muted)" }}>Tax</span>
                  <span
                    className="font-medium"
                    style={{ color: "var(--fg)" }}>
                    {formatPrice(0, currency)}
                  </span>
                </div>
                <div
                  className="flex justify-between items-center pt-3 border-t"
                  style={{ borderColor: "var(--border)" }}>
                  <span
                    className="text-lg font-bold"
                    style={{ color: "var(--fg)" }}>
                    Total
                  </span>
                  <span
                    className="text-xl font-bold"
                    style={{ color: "var(--accent)" }}>
                    {formatPrice(total, currency)}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default OrderCard;
