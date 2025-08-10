"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils/formatPrice";
import type { OrderDoc } from "@/lib/sanity/queries";
import Image from "next/image";

type Props = {
  order: OrderDoc;
};

const StatusBadge = ({ status }: { status: string }) => {
  const map: Record<string, string> = {
    completed:
      "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200",
    pending:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
    refunded:
      "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  };
  const cls =
    map[status] ||
    "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  return (
    <span className={`text-xs font-medium px-2 py-1 rounded ${cls}`}>
      {label}
    </span>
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
    <Card className="p-4">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted-foreground">Order</div>
          <div className="font-mono text-sm bg-[color-mix(in_oklab,var(--fg)_6%,transparent)] rounded px-2 py-0.5">
            #{order._id.slice(-8)}
          </div>
          <StatusBadge status={order.status} />
        </div>
        <div className="text-sm text-muted-foreground">
          {new Date(order.createdAt).toLocaleString()}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Items</span>
          <span className="font-medium">{itemsCount}</span>
        </div>
        <div className="sm:justify-self-center flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Customer</span>
          <span
            className="font-medium truncate max-w-[220px]"
            title={order.customerEmail || order.customerName || ""}>
            {order.customerName || order.customerEmail || "—"}
          </span>
        </div>
        <div className="sm:justify-self-end flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Total</span>
          <span className="font-semibold">
            {formatPrice(order.total, currency)}
          </span>
        </div>
      </div>

      {/* Thumbnails row */}
      {order.items?.length ? (
        <div className="mt-3 flex -space-x-2 overflow-hidden">
          {order.items.slice(0, 6).map((it, idx) => (
            <div
              key={`${it.sku || it.title}-${idx}`}
              className="inline-block h-10 w-10 rounded overflow-hidden border"
              style={{ borderColor: "var(--border)" }}>
              {it.imageUrl ? (
                <Image
                  src={it.imageUrl}
                  alt={it.title}
                  width={40}
                  height={40}
                  className="h-10 w-10 object-cover"
                />
              ) : (
                <div className="h-10 w-10 bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]" />
              )}
            </div>
          ))}
          {order.items.length > 6 && (
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded border text-xs bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]"
              style={{ borderColor: "var(--border)" }}>
              +{order.items.length - 6}
            </div>
          )}
        </div>
      ) : null}

      {/* Actions */}
      <div className="mt-4 flex justify-between items-center">
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <span>Currency: {currency}</span>
          {order.couponCode && (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px]"
              style={{ borderColor: "var(--border)" }}>
              <span className="opacity-70">Coupon</span>
              <span className="font-medium tracking-wide">
                {order.couponCode}
              </span>
              {order.discountPercent ? (
                <span className="opacity-70">
                  ({order.discountPercent}% off)
                </span>
              ) : null}
            </span>
          )}
        </div>
        <Button
          variant="secondary"
          className="gap-2"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={`order-details-${order._id}`}>
          <span>{open ? "Hide details" : "View details"}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`h-4 w-4 transition-transform ${open ? "rotate-180" : "rotate-0"}`}>
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.186l3.71-3.955a.75.75 0 111.08 1.04l-4.24 4.52a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </Button>
      </div>

      {/* Details */}
      {open && (
        <div
          id={`order-details-${order._id}`}
          className="mt-4 border-t pt-4"
          style={{ borderColor: "var(--border)" }}>
          <div className="space-y-3">
            {order.items.map((item, idx) => {
              const lineTotal = (item.price || 0) * (item.quantity || 0);
              return (
                <div
                  key={`${item.sku}-${idx}`}
                  className="flex items-center gap-3">
                  <div
                    className="h-14 w-14 rounded overflow-hidden border flex-shrink-0"
                    style={{ borderColor: "var(--border)" }}>
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        width={56}
                        height={56}
                        className="h-14 w-14 object-cover"
                      />
                    ) : (
                      <div className="h-14 w-14 bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-medium truncate"
                      title={item.title}>
                      {item.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      SKU: {item.sku || "—"}
                    </div>
                  </div>
                  <div className="hidden sm:flex sm:flex-col sm:items-end gap-0.5 text-sm">
                    <div>
                      {formatPrice(item.price || 0, currency)} × {item.quantity}
                    </div>
                    <div className="font-semibold">
                      {formatPrice(lineTotal, currency)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cost breakdown */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-muted-foreground">Customer email</div>
              <div className="font-medium">{order.customerEmail || "—"}</div>
            </div>
            <div className="sm:text-right">
              <div className="text-muted-foreground">Stripe session</div>
              <div
                className="font-mono text-xs truncate"
                title={order.stripeSessionId}>
                {order.stripeSessionId || "—"}
              </div>
            </div>
          </div>

          <div
            className="mt-4 border-t pt-4 space-y-2"
            style={{ borderColor: "var(--border)" }}>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            {hasDiscount && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Discount
                  {order.couponCode
                    ? ` (${order.couponCode}${order.discountPercent ? ` · ${order.discountPercent}%` : ""})`
                    : ""}
                </span>
                <span className="font-medium text-green-600 dark:text-green-400">
                  - {formatPrice(discountAmount, currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Shipping</span>
              <span className="font-medium">{formatPrice(0, currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              <span className="font-medium">{formatPrice(0, currency)}</span>
            </div>
            <div
              className="flex justify-between items-center pt-2 border-t"
              style={{ borderColor: "var(--border)" }}>
              <span className="text-sm">Total</span>
              <span className="text-base font-semibold">
                {formatPrice(total, currency)}
              </span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default OrderCard;
