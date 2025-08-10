"use client";
import { useEffect, useRef, useState } from "react";
import { useCart, type CartItem } from "@/store/cart";
// Note: avoid importing server-only live helpers in client code

type SaleBanner = {
  active: boolean;
  title?: string;
  message?: string;
  couponCode?: string;
  discountPercent?: number;
  startsAt?: string;
  endsAt?: string;
};

// No direct GROQ in client; we use internal API routes

export function useLiveCart() {
  const { items, reconcileMany, coupon, setCoupon } = useCart();
  const [banner, setBanner] = useState<SaleBanner | null>(null);
  const initializedRef = useRef(false);

  // When items change, future polls will validate against backend

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        // Initial fetch of active banner via API
        const bannerRes = await fetch("/api/marketing/sale-banner");
        if (!cancelled && bannerRes.ok) {
          const data = (await bannerRes.json()) as
            | SaleBanner
            | { active?: boolean }
            | null;
          const active = (data && (data as SaleBanner).active) || false;
          const nextBanner = active ? (data as SaleBanner) : null;
          setBanner(nextBanner);
          if (
            nextBanner?.active &&
            nextBanner.couponCode &&
            coupon &&
            coupon.trim().toLowerCase() !==
              nextBanner.couponCode.trim().toLowerCase()
          ) {
            setCoupon(undefined);
          }
        }

        // Initial fetch of all products to reconcile at once
        if (items.length > 0) {
          const validateRes = await fetch("/api/cart/validate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items }),
          });
          if (!cancelled && validateRes.ok) {
            const data = (await validateRes.json()) as {
              updates?: Array<
                Partial<CartItem> & {
                  productId?: string;
                  sku?: string;
                  active?: boolean;
                }
              >;
            };
            if (Array.isArray(data.updates) && data.updates.length) {
              reconcileMany(data.updates);
            }
          }
        }
      } catch {
        // ignore boot errors
      } finally {
        initializedRef.current = true;
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Poll every 20s to reconcile prices/inventory against backend
    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        if (items.length === 0) return;
        const res = await fetch("/api/cart/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });
        if (!cancelled && res.ok) {
          const data = (await res.json()) as {
            updates?: Array<
              Partial<CartItem> & {
                productId?: string;
                sku?: string;
                active?: boolean;
              }
            >;
          };
          if (Array.isArray(data.updates) && data.updates.length) {
            reconcileMany(data.updates);
          }
        }
      } catch {
        // ignore
      }
    }, 20000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [items, reconcileMany]);

  useEffect(() => {
    // Poll banner every 30s via API
    const interval = setInterval(async () => {
      try {
        const bannerRes = await fetch("/api/marketing/sale-banner");
        if (bannerRes.ok) {
          const data = (await bannerRes.json()) as
            | SaleBanner
            | { active?: boolean }
            | null;
          const active = (data && (data as SaleBanner).active) || false;
          const nextBanner = active ? (data as SaleBanner) : null;
          setBanner(nextBanner);
          if (
            nextBanner?.active &&
            nextBanner.couponCode &&
            coupon &&
            coupon.trim().toLowerCase() !==
              nextBanner.couponCode.trim().toLowerCase()
          ) {
            setCoupon(undefined);
          }
        }
      } catch {
        // ignore
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [coupon, setCoupon]);

  return { banner } as const;
}
