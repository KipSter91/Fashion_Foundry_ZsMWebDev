"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils/formatPrice";
import { motion } from "framer-motion";
import { Eye, ShoppingBag } from "lucide-react";
import { useState } from "react";

export interface ProductPreview {
  slug: string;
  title: string;
  price: number; // in cents
  compareAtPrice?: number; // in cents
  imageUrl?: string;
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: string[];
}

export function ProductCard({ p }: { p: ProductPreview }) {
  const [isHovered, setIsHovered] = useState(false);
  const hasDiscount = p.compareAtPrice && p.compareAtPrice > p.price;
  const isOutOfStock = p.inventory === 0;
  const percent = hasDiscount
    ? Math.round(((p.compareAtPrice! - p.price) / p.compareAtPrice!) * 100)
    : 0;

  return (
    <motion.div
      layout
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ 
        duration: 0.3, 
        ease: "easeOut",
        scale: { duration: 0.2 }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group cursor-pointer">
      
      <Link href={`/products/${p.slug}`}>
        <div
          className="relative overflow-hidden rounded-xl shadow-sm transition-shadow duration-300 group-hover:shadow-xl"
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
          }}>
          
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden rounded-t-xl">
            {p.imageUrl ? (
              <div className="relative w-full h-full overflow-hidden">
                <motion.div
                  className="w-full h-full"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}>
                  <Image
                    src={p.imageUrl}
                    alt={p.title}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                    className="object-contain w-full h-full"
                  />
                </motion.div>
              </div>
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ background: "var(--surface)" }}>
                <ShoppingBag size={32} className="opacity-30" />
              </div>
            )}
            
            {/* Out of Stock Overlay */}
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <div className="text-white font-semibold text-sm bg-black/80 px-3 py-1 rounded-full">
                  Out of Stock
                </div>
              </div>
            )}
            
            {/* Discount Badge */}
            {hasDiscount && !isOutOfStock && (
              <div
                className="absolute top-3 left-3 px-2 py-1 rounded-full text-xs font-semibold text-white"
                style={{ background: "var(--accent)" }}>
                -{percent}%
              </div>
            )}
            
            {/* View Details Overlay */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ 
                opacity: isHovered ? 1 : 0,
                y: isHovered ? 0 : 20
              }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-3 left-3 right-3">
              <div
                className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium text-white backdrop-blur-md"
                style={{ background: "color-mix(in oklab, var(--accent) 90%, transparent)" }}>
                <Eye size={16} />
                View Details
              </div>
            </motion.div>
          </div>
          
          {/* Content */}
          <div className="p-4 space-y-3">
            {/* Title */}
            <h3
              className="font-semibold text-base line-clamp-2 min-h-[3rem] leading-6"
              style={{ color: "var(--fg)" }}>
              {p.title}
            </h3>
            
            {/* Categories */}
            {p.categories && p.categories.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {p.categories.slice(0, 2).map((cat) => (
                  <span
                    key={cat}
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                      background: "color-mix(in oklab, var(--accent) 10%, transparent)",
                      color: "var(--accent)",
                    }}>
                    {cat}
                  </span>
                ))}
              </div>
            )}
            
            {/* Price */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span 
                  className="font-bold text-lg tabular-nums"
                  style={{ color: "var(--fg)" }}>
                  {formatPrice(p.price)}
                </span>
                {hasDiscount && (
                  <span 
                    className="text-sm line-through opacity-60 tabular-nums"
                    style={{ color: "var(--muted)" }}>
                    {formatPrice(p.compareAtPrice!)}
                  </span>
                )}
              </div>
              
              {/* Stock Status */}
              {typeof p.inventory === "number" && p.inventory <= 5 && p.inventory > 0 && (
                <div
                  className="text-xs font-medium px-2 py-1 rounded-full"
                  style={{
                    background: "color-mix(in oklab, var(--accent) 15%, transparent)",
                    color: "var(--accent)",
                  }}>
                  {p.inventory} left
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
