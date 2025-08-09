"use client";

import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Order History</h1>
          <p className="text-muted-foreground">
            View your past orders and track your purchases
          </p>
        </div>

        {/* Order History */}
        <Card className="p-6">
          {ordersLoading ? (
            <div className="text-center py-12">
              <div className="animate-pulse">Loading orders...</div>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium mb-2">No Orders Yet</h3>
              <p className="text-muted-foreground mb-6">
                Your order history will appear here after your first purchase.
              </p>
              <Link href="/products">
                <Button>Start Shopping</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="border border-border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium">
                        Order #{order._id.slice(-8)}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        order.status === "completed"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : order.status === "pending"
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                      }`}>
                      {order.status.charAt(0).toUpperCase() +
                        order.status.slice(1)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.sku}-${index}`}
                        className="flex justify-between text-sm">
                        <span>
                          {item.title} × {item.quantity}
                        </span>
                        <span>€{(item.price / 100).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                    <span className="font-medium">Total</span>
                    <span className="font-medium">
                      €{(order.total / 100).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </Container>
  );
}
