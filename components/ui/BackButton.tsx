"use client";

import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface BackButtonProps {
  fallbackUrl?: string;
  className?: string;
}

export function BackButton({
  fallbackUrl = "/products",
  className = "",
}: BackButtonProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    // Check if we can go back in history
    setCanGoBack(window.history.length > 1);
  }, []);

  const handleBack = () => {
    // If there's a category in URL params, go back to that category
    const category = searchParams.get("from");
    if (category) {
      router.push(`/products?category=${category}`);
      return;
    }

    // Try to go back in history, fallback to products page
    if (canGoBack) {
      router.back();
    } else {
      router.push(fallbackUrl);
    }
  };

  return (
    <motion.button
      onClick={handleBack}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80 hover:shadow-md ${className}`}
      style={{
        background: "var(--surface)",
        color: "var(--muted)",
        border: "1px solid var(--border)",
      }}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{
        scale: 1.02,
        x: -2,
      }}
      whileTap={{ scale: 0.98 }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = "var(--fg)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "var(--muted)";
      }}>
      <ArrowLeft size={16} />
      <span>Back</span>
    </motion.button>
  );
}
