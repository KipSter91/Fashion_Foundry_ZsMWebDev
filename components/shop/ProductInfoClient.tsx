"use client";

import { motion } from "framer-motion";
import { formatPrice } from "@/lib/utils/formatPrice";
import { RichText } from "@/components/ui/RichText";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { Package, AlertTriangle, CheckCircle } from "lucide-react";
import type { PortableTextBlock } from "@portabletext/react";

interface ProductInfoClientProps {
  product: {
    _id: string;
    title: string;
    sku?: string;
    price?: number;
    priceCents?: number;
    compareAtPrice?: number;
    compareAtCents?: number;
    inventory?: number;
    active?: boolean;
    categories?: Array<{ _id: string; title: string }>;
    description?: PortableTextBlock[] | null;
    imageUrl?: string;
    slug: string | { current: string };
  };
}

export function ProductInfoClient({ product }: ProductInfoClientProps) {
  const isOutOfStock = product.inventory === 0;
  const isLowStock = typeof product.inventory === "number" && product.inventory > 0 && product.inventory <= 5;
  const isInStock = typeof product.inventory === "number" && product.inventory > 5;

  const getStockInfo = () => {
    if (isOutOfStock) {
      return {
        icon: <AlertTriangle size={16} />,
        text: "Out of stock",
        color: "#dc2626",
        bgColor: "color-mix(in oklab, #dc2626 10%, transparent)"
      };
    }
    if (isLowStock) {
      return {
        icon: <Package size={16} />,
        text: `Only ${product.inventory} left in stock`,
        color: "#f59e0b",
        bgColor: "color-mix(in oklab, #f59e0b 10%, transparent)"
      };
    }
    if (isInStock) {
      return {
        icon: <CheckCircle size={16} />,
        text: "In stock",
        color: "#059669",
        bgColor: "color-mix(in oklab, #059669 10%, transparent)"
      };
    }
    return null;
  };

  const stockInfo = getStockInfo();
  const discountPercentage = product.compareAtCents && product.priceCents 
    ? Math.round(((product.compareAtCents - product.priceCents) / product.compareAtCents) * 100)
    : 0;

  return (
    <motion.div 
      className="space-y-8"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Title and SKU */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h1 className="text-3xl font-bold mb-3 leading-tight" style={{ color: "var(--fg)" }}>
          {product.title}
        </h1>
        {product.sku && (
          <div 
            className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border"
            style={{ 
              color: "var(--muted)", 
              background: "var(--surface)",
              borderColor: "var(--border)"
            }}
          >
            SKU: {product.sku}
          </div>
        )}
      </motion.div>

      {/* Price Section */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl font-black tabular-nums" style={{ color: "var(--fg)" }}>
            {formatPrice(product.priceCents ?? Math.round((product.price ?? 0) * 100))}
          </span>
          
          {product.compareAtCents && product.compareAtCents > (product.priceCents ?? 0) && (
            <>
              <span className="text-lg line-through opacity-40 tabular-nums">
                {formatPrice(product.compareAtCents)}
              </span>
              <motion.span
                className="px-2 py-1 rounded-md text-xs font-bold text-white shadow-sm"
                style={{ background: "linear-gradient(135deg, #dc2626, #991b1b)" }}
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 300 }}
              >
                {discountPercentage}% OFF
              </motion.span>
            </>
          )}
        </div>
      </motion.div>

      {/* Categories */}
      {product.categories && product.categories.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xs font-semibold mb-3 opacity-60 uppercase tracking-wider">
            Categories
          </h3>
          <div className="flex flex-wrap gap-2">
            {product.categories.map((cat, index) => (
              <motion.span
                key={cat._id}
                className="px-3 py-1 rounded-lg text-xs font-medium shadow-sm hover:shadow-md transition-all cursor-pointer"
                style={{
                  background: "var(--surface)",
                  color: "var(--fg)",
                  border: "1px solid var(--border)"
                }}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.4 + (index * 0.1) }}
                whileHover={{ scale: 1.05, y: -1 }}
              >
                {cat.title}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Stock Status */}
      {stockInfo && (
        <motion.div
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border"
          style={{
            color: stockInfo.color,
            background: stockInfo.bgColor,
            borderColor: `${stockInfo.color}30`
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
        >
          {stockInfo.icon}
          {stockInfo.text}
        </motion.div>
      )}

      {/* Add to Cart Button - only if not out of stock */}
      {!isOutOfStock && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <AddToCartButton
            product={{
              sku: product.sku || `product-${product._id}`,
              productId: product._id,
              displaySku: product.sku || undefined,
              title: product.title,
              price: product.priceCents ?? 0,
              inventory: product.inventory,
              imageUrl: product.imageUrl,
              slug: typeof product.slug === "string" ? product.slug : product.slug?.current || "",
            }}
          />
        </motion.div>
      )}

      {/* Description */}
      {product.description && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-bold mb-4" style={{ color: "var(--fg)" }}>
            Product Details
          </h3>
          <motion.div 
            className="prose prose-sm max-w-none p-4 rounded-lg border"
            style={{ 
              background: "var(--surface)",
              borderColor: "var(--border)"
            }}
            whileHover={{ scale: 1.005 }}
            transition={{ duration: 0.2 }}
          >
            <RichText value={product.description} />
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
