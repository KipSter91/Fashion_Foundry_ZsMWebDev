"use client";

import { motion } from "framer-motion";
import { ProductCard } from "./ProductCard";
import { CategoryFilter } from "./CategoryFilter";

interface Product {
  slug: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  imageUrl?: string;
  sku?: string;
  inventory?: number;
  active?: boolean;
  categories?: string[];
}

interface Category {
  _id: string;
  title: string;
  slug: { current: string } | string;
}

interface ProductsPageClientProps {
  products: Product[];
  categories: Category[];
  currentCategory?: string;
}

export function ProductsPageClient({ products, categories, currentCategory }: ProductsPageClientProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Animated Title */}
      <motion.h1 
        className="text-2xl font-semibold"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ 
          duration: 0.6, 
          ease: "easeOut",
          delay: 0.1 
        }}
      >
        Products
      </motion.h1>

      {/* Animated Category Filter */}
      {categories.length > 0 && (
        <motion.div 
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 0.6, 
            ease: "easeOut",
            delay: 0.2 
          }}
        >
          <CategoryFilter
            categories={categories}
            currentCategory={currentCategory}
          />
        </motion.div>
      )}

      {/* Animated Products Grid */}
      <motion.div 
        className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        {products.map((p, index) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.5, 
              delay: 0.5 + (index * 0.1),
              ease: "easeOut" 
            }}
          >
            <ProductCard p={p} />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
