"use client";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { BackButton } from "@/components/ui/BackButton";
import { ShoppingBag, SearchX } from "lucide-react";
import { motion } from "framer-motion";

// Shared spring-like transition timings mirroring empty cart/profile empty states
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay,
    duration: 0.6,
    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
  },
});

export default function NotFound() {
  return (
    <Container>
      <motion.div
        key="not-found-wrapper"
        className="py-24 text-center max-w-xl mx-auto"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}>
        <div className="mb-8 flex justify-center">
          <motion.div
            key="not-found-icon"
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
            }}
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            whileHover={{ scale: 1.08, rotate: 5 }}>
            <SearchX
              size={40}
              style={{ color: "var(--muted)" }}
            />
          </motion.div>
        </div>

        <motion.h1
          className="text-3xl font-bold mb-4"
          style={{ color: "var(--fg)" }}
          {...fadeUp(0.15)}>
          Page Not Found
        </motion.h1>
        <motion.p
          className="mb-10 text-base leading-relaxed"
          style={{ color: "var(--muted)" }}
          {...fadeUp(0.25)}>
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
          Let’s get you back to exploring elegant accessories.
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          {...fadeUp(0.35)}>
          <motion.div
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}>
            <Button
              href="/products"
              size="lg"
              className="justify-center">
              <ShoppingBag size={18} /> Browse Products
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}>
            <BackButton />
          </motion.div>
        </motion.div>
      </motion.div>
    </Container>
  );
}
