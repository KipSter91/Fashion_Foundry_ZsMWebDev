"use client";
import { motion } from "framer-motion";
import { Search, Package, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Props {
  q?: string;
  category?: string;
}

export function EmptyProductsState({ q, category }: Props) {
  const isSearch = Boolean(q);
  const isCategory = Boolean(category) && !q;

  const title = isSearch
    ? `No results for "${q}"`
    : isCategory
      ? "No products in this category"
      : "No products available";

  const message = isSearch
    ? "Try different keywords or explore all products below."
    : isCategory
      ? "This category is currently empty. Check back later or browse others."
      : "We're working on adding products. Please check back soon!";

  const Icon = isSearch ? Search : Package;

  return (
    <motion.div
      key="empty-products"
      className="py-20 text-center max-w-lg mx-auto"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}>
      <motion.div
        key="empty-products-icon"
        className="mx-auto w-24 h-24 mb-6 rounded-full flex items-center justify-center"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
        }}
        initial={{ scale: 0.5, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        whileHover={{ scale: 1.1, rotate: 5 }}>
        <Icon
          size={40}
          style={{ color: "var(--muted)" }}
        />
      </motion.div>
      <motion.h2
        className="text-2xl font-bold mb-3"
        style={{ color: "var(--fg)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}>
        {title}
      </motion.h2>
      <motion.p
        className="text-base mb-8"
        style={{ color: "var(--muted)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.6 }}>
        {message}
      </motion.p>
      <motion.div
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}>
        <Button
          href="/products"
          size="lg"
          className="justify-center">
          <ShoppingBag size={18} /> Browse All Products
        </Button>
      </motion.div>
    </motion.div>
  );
}
