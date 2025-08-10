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
            <div className="text-center py-10">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium mb-2">No Orders Yet</h3>
              <p className="text-muted-foreground mb-6">
                Your order history will appear here after your first purchase.
              </p>
              <Link href="/products">
                <Button>Start Shopping</Button>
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
