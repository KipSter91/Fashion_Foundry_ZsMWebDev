"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Heart } from "lucide-react";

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
              Where style meets innovation. Discover curated fashion that
              defines your unique identity, crafted with passion and designed
              for the modern trendsetter.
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
                Explore Collection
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
              More than fashion – it&apos;s a lifestyle revolution
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: "Curated Excellence",
                description:
                  "Hand-picked pieces from emerging designers and established brands, ensuring every item meets our high standards.",
              },
              {
                icon: Zap,
                title: "Trend-Forward",
                description:
                  "Stay ahead of the curve with our fashion-forward selections that define tomorrow's trends today.",
              },
              {
                icon: Heart,
                title: "Sustainable Fashion",
                description:
                  "Committed to ethical practices and sustainable materials that look good and feel good for the planet.",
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
              Ready to Transform Your Wardrobe?
            </h2>
            <p
              className="text-lg mb-10 max-w-2xl mx-auto"
              style={{ color: "var(--muted)" }}>
              Join thousands of fashion enthusiasts who&apos;ve discovered their
              perfect style with Fashion Foundry. Your journey to exceptional
              fashion starts here.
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
