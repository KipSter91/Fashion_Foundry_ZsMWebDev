"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface ProductDetailClientProps {
  product: {
    title: string;
    imageUrl?: string;
    allImageUrls?: string[];
  };
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  return (
    <motion.div 
      className="space-y-4"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.div
        className="aspect-square overflow-hidden rounded-md flex items-center justify-center"
        style={{ background: "var(--surface)" }}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3 }}
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.title}
            width={800}
            height={800}
            quality={95}
            priority={true}
            className="h-full w-full object-contain"
          />
        ) : null}
      </motion.div>

      {/* Additional Images */}
      {product.allImageUrls && product.allImageUrls.length > 1 && (
        <motion.div 
          className="grid grid-cols-4 gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {product.allImageUrls.slice(1, 5).map((url, index) => (
            <motion.div
              key={index}
              className="aspect-square overflow-hidden rounded flex items-center justify-center"
              style={{ background: "var(--surface)" }}
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              custom={index}
            >
              <Image
                src={url}
                alt={`${product.title} ${index + 2}`}
                width={200}
                height={200}
                quality={90}
                className="h-full w-full object-contain"
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
