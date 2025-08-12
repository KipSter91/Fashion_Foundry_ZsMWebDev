"use client";

import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import OrderCard from "@/components/shop/OrderCard";
import { fetchUserOrders, type OrderDoc } from "@/lib/sanity/queries";
import { ShoppingBag, Package2 } from "lucide-react";

export default function ProfilePage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Handle mounting to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load user orders
  useEffect(() => {
    async function loadOrders() {
      if (user?.id) {
        setOrdersLoading(true);
        try {
          const userOrders = await fetchUserOrders(user.id);
          setOrders(userOrders);
        } catch (error) {
          console.error("Failed to load orders:", error);
        } finally {
          setOrdersLoading(false);
        }
      } else {
        setOrdersLoading(false);
      }
    }

    if (mounted && isLoaded) {
      if (isSignedIn && user?.id) {
        loadOrders();
      } else {
        setOrdersLoading(false);
      }
    }
  }, [user?.id, isSignedIn, mounted, isLoaded]);

  // Don't render anything until mounted
  if (!mounted) {
    return null;
  }

  // Show loading while Clerk loads
  if (!isLoaded) {
    return (
      <Container>
        <div className="py-16 text-center">
          <div className="animate-pulse">Loading profile...</div>
        </div>
      </Container>
    );
  }

  // Redirect if not signed in
  if (!isSignedIn) {
    redirect("/");
  }

  return (
    <Container>
      <div className="py-8">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-1">Order History</h1>
          <p className="text-muted-foreground text-sm">
            Review past purchases and drill into full order details
          </p>
        </div>

        {ordersLoading ? (
          <Card className="p-6">
            <div className="text-center py-10">
              <div className="animate-pulse">Loading orders...</div>
            </div>
          </Card>
        ) : orders.length === 0 ? (
          <Card className="p-6">
            <div className="text-center py-12">
              <div
                className="mx-auto w-24 h-24 mb-6 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "color-mix(in oklab, var(--accent) 10%, transparent)",
                }}>
                <Package2
                  size={40}
                  className="opacity-60"
                  style={{ color: "var(--accent)" }}
                />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Orders Yet</h3>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Your order history will appear here after your first purchase.
                Start exploring our amazing products!
              </p>
              <Link href="/products">
                <Button className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all hover:scale-105">
                  <ShoppingBag size={18} />
                  Start Shopping
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
              />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}
