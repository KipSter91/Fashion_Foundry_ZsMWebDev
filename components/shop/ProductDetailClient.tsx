"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";

interface ProductDetailClientProps {
  product: {
    title: string;
    imageUrl?: string;
    allImageUrls?: string[];
  };
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const images = product.allImageUrls || (product.imageUrl ? [product.imageUrl] : []);

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Main Image */}
      <motion.div
        className="aspect-square overflow-hidden rounded-xl flex items-center justify-center shadow-lg"
        style={{ background: "var(--surface)" }}
        layout
        key={selectedImage}
      >
        {images[selectedImage] ? (
          <motion.div
            className="relative w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Image
              src={images[selectedImage]}
              alt={product.title}
              fill
              quality={95}
              priority={selectedImage === 0}
              className="object-contain transition-transform duration-300 hover:scale-105"
            />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center p-8"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              📷
            </div>
            <p className="text-sm opacity-60">No image available</p>
          </motion.div>
        )}
      </motion.div>

      {/* Thumbnail Gallery */}
      {images.length > 1 && (
        <motion.div 
          className="grid grid-cols-4 gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {images.slice(0, 4).map((url, index) => (
            <motion.button
              key={index}
              className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                selectedImage === index 
                  ? 'border-[var(--accent)] shadow-md' 
                  : 'border-transparent hover:border-[var(--border)]'
              }`}
              style={{ background: "var(--surface)" }}
              onClick={() => setSelectedImage(index)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + (index * 0.1) }}
            >
              <Image
                src={url}
                alt={`${product.title} ${index + 1}`}
                width={100}
                height={100}
                quality={80}
                className="h-full w-full object-contain"
              />
            </motion.button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
