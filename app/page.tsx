"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Gem, Watch, ShoppingBag } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-7xl font-bold tracking-tight"
              style={{ color: "var(--fg)" }}>
              Fashion{" "}
              <span
                className="relative"
                style={{ color: "var(--accent)" }}>
                Foundry
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="absolute bottom-0 left-0 right-0 h-1 rounded"
                  style={{ background: "var(--accent)" }}
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-6 text-xl sm:text-2xl leading-relaxed max-w-3xl mx-auto"
              style={{ color: "var(--muted)" }}>
              The ultimate destination for premium accessories. Discover
              handcrafted bags, luxury watches, statement jewelry, and timeless
              pieces that complete your perfect look.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl text-lg font-medium transition-all duration-200 hover:scale-105"
                style={{
                  background: "var(--accent)",
                  color: "#0b1220",
                }}>
                Explore Accessories
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-lg font-medium border transition-all duration-200 hover:scale-105"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--fg)",
                  background: "var(--card)",
                }}>
                Our Story
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section
        className="py-24"
        style={{ background: "var(--surface)" }}>
        <div className="mx-auto max-w-6xl px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16">
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight"
              style={{ color: "var(--fg)" }}>
              Why Choose Fashion Foundry?
            </h2>
            <p
              className="mt-4 text-lg"
              style={{ color: "var(--muted)" }}>
              Every accessory tells a story – let us help you tell yours
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ShoppingBag,
                title: "Premium Handbags",
                description:
                  "Carefully curated collection of luxury handbags, from everyday essentials to statement pieces that elevate any outfit.",
              },
              {
                icon: Watch,
                title: "Luxury Timepieces",
                description:
                  "Discover exquisite watches that blend craftsmanship with contemporary design, perfect for every occasion.",
              },
              {
                icon: Gem,
                title: "Statement Jewelry",
                description:
                  "Handpicked jewelry pieces that add the perfect finishing touch, from delicate everyday wear to bold statement accessories.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group p-8 rounded-2xl border transition-all duration-300"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                }}>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"
                  style={{ background: "var(--accent)" }}>
                  <feature.icon
                    size={24}
                    color="#0b1220"
                  />
                </div>
                <h3
                  className="text-xl font-semibold mb-3"
                  style={{ color: "var(--fg)" }}>
                  {feature.title}
                </h3>
                <p style={{ color: "var(--muted)" }}>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}>
            <h2
              className="text-3xl sm:text-4xl font-bold tracking-tight mb-6"
              style={{ color: "var(--fg)" }}>
              Ready to Complete Your Look?
            </h2>
            <p
              className="text-lg mb-10 max-w-2xl mx-auto"
              style={{ color: "var(--muted)" }}>
              Join thousands of style enthusiasts who&apos;ve discovered the
              perfect accessories with Fashion Foundry. From handbags to
              jewelry, find pieces that define your unique style.
            </p>
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 px-10 py-5 rounded-xl text-lg font-medium transition-all duration-200 hover:scale-105"
              style={{
                background: "var(--accent)",
                color: "#0b1220",
              }}>
              Start Shopping
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
