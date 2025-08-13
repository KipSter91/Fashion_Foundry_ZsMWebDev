"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Category {
  _id: string;
  title: string;
  slug: { current: string } | string;
}

interface Props {
  categories: Category[];
  currentCategory?: string;
}

export function CategoryFilter({ categories, currentCategory }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Shortened names for desktop display
  const getShortenedName = (title: string) => {
    const shortNames: { [key: string]: string } = {
      "Bags & Backpacks": "Bags",
      Jewelry: "Jewelry",
      Sunglasses: "Sunglasses",
      "Hats & Caps": "Hats",
      "Scarves & Shawls": "Scarves",
      Belts: "Belts",
      Watches: "Watches",
      "Wallets & Cardholders": "Wallets",
    };
    return shortNames[title] || title;
  };

  const getCurrentCategoryTitle = () => {
    if (!currentCategory) return "All Categories";
    const cat = categories.find((c) => {
      const slug = typeof c.slug === "string" ? c.slug : c.slug.current;
      return slug === currentCategory;
    });
    return cat?.title || "All Categories";
  };

  return (
    <div
      className="relative"
      ref={dropdownRef}>
      {/* Desktop: Flexible layout with shortened names */}
      <motion.div
        className="hidden lg:flex flex-wrap gap-3 justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.98 }}>
          <Link
            href="/products"
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm text-center block ${
              !currentCategory
                ? "text-white shadow-md"
                : "hover:opacity-80 hover:shadow-md"
            }`}
            style={{
              background: !currentCategory
                ? "linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 80%, #000))"
                : "var(--surface)",
              color: !currentCategory ? "white" : "var(--fg)",
              border: !currentCategory ? "none" : "1px solid var(--border)",
            }}>
            All Products
          </Link>
        </motion.div>
        {categories.map((cat, index) => {
          const slug =
            typeof cat.slug === "string" ? cat.slug : cat.slug.current;
          const isActive = currentCategory === slug;
          return (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.4,
                delay: 0.2 + index * 0.1,
                ease: "easeOut",
              }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.98 }}>
              <Link
                href={`/products?category=${slug}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm text-center block ${
                  isActive
                    ? "text-white shadow-md"
                    : "hover:opacity-80 hover:shadow-md"
                }`}
                style={{
                  background: isActive
                    ? "linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 80%, #000))"
                    : "var(--surface)",
                  color: isActive ? "white" : "var(--fg)",
                  border: isActive ? "none" : "1px solid var(--border)",
                }}>
                {getShortenedName(cat.title)}
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Mobile/Tablet: Show dropdown */}
      <motion.div
        className="lg:hidden"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}>
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors"
          style={{
            background: "var(--surface)",
            color: "var(--fg)",
            border: `1px solid var(--border)`,
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}>
          <span>{getCurrentCategoryTitle()}</span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}>
            <ChevronDown size={16} />
          </motion.div>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="absolute top-full left-0 right-0 mt-1 py-2 rounded-lg shadow-lg border z-50 max-h-64 overflow-y-auto scrollbar-hide"
              style={{
                background: "var(--card)",
                borderColor: "var(--border)",
              }}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}>
                <Link
                  href="/products"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-4 py-2 text-sm hover:opacity-80 transition-opacity"
                  style={{ color: "var(--fg)" }}>
                  <span>All Products</span>
                  {!currentCategory && (
                    <Check
                      size={16}
                      style={{ color: "var(--accent)" }}
                    />
                  )}
                </Link>
                {categories.map((cat, index) => {
                  const slug =
                    typeof cat.slug === "string" ? cat.slug : cat.slug.current;
                  const isActive = currentCategory === slug;
                  return (
                    <motion.div
                      key={cat._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * (index + 1) }}>
                      <Link
                        href={`/products?category=${slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between px-4 py-2 text-sm hover:opacity-80 transition-opacity"
                        style={{ color: "var(--fg)" }}>
                        <span>{cat.title}</span>
                        {isActive && (
                          <Check
                            size={16}
                            style={{ color: "var(--accent)" }}
                          />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
