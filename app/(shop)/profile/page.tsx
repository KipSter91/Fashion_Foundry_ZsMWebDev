"use client";

import { useUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import OrderCard from "@/components/shop/OrderCard";
import { fetchUserOrders, type OrderDoc } from "@/lib/sanity/queries";
import { ShoppingBag, Package2 } from "lucide-react";
import { motion } from "framer-motion";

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
        <motion.div
          className="py-20 text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}>
          <motion.div
            className="animate-pulse"
            style={{ color: "var(--muted)" }}>
            Loading profile...
          </motion.div>
        </motion.div>
      </Container>
    );
  }

  // Redirect if not signed in
  if (!isSignedIn) {
    redirect("/");
  }

  return (
    <Container>
      <motion.div
        className="py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}>
        {/* Page Header */}
        <motion.div
          className="mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.6 }}>
          <motion.h1
            className="text-3xl font-bold mb-2"
            style={{ color: "var(--fg)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}>
            Order History
          </motion.h1>
          <motion.p
            className="text-base"
            style={{ color: "var(--muted)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}>
            Review past purchases and track your orders
          </motion.p>
        </motion.div>

        {ordersLoading ? (
          <motion.div
            className="p-6 rounded-xl border"
            style={{
              borderColor: "var(--border)",
              background: "var(--card)",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}>
            <div className="text-center py-12">
              <motion.div
                className="animate-pulse"
                style={{ color: "var(--muted)" }}>
                Loading orders...
              </motion.div>
            </div>
          </motion.div>
        ) : orders.length === 0 ? (
          <motion.div
            key="empty-orders"
            className="py-20 text-center max-w-lg mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}>
            <motion.div
              key="empty-orders-icon"
              className="mx-auto w-20 h-20 mb-6 rounded-full flex items-center justify-center"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
              }}
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              whileHover={{ scale: 1.1, rotate: 5 }}>
              <Package2
                size={32}
                style={{ color: "var(--muted)" }}
              />
            </motion.div>

            <motion.h3
              key="empty-orders-title"
              className="text-2xl font-bold mb-3"
              style={{ color: "var(--fg)" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}>
              No Orders Yet
            </motion.h3>
            <motion.p
              key="empty-orders-text"
              className="text-base mb-8"
              style={{ color: "var(--muted)" }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}>
              Ready to discover great products? Place your first order!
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
        ) : (
          <motion.div
            className="space-y-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}>
            {orders.map((order, idx) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.05 * idx, duration: 0.4 }}>
                <OrderCard order={order} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>
    </Container>
  );
}
