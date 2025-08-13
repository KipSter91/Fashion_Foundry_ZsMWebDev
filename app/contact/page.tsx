"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function ContactPage() {
  return (
    <Container className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-6"
            style={{ color: "var(--fg)" }}>
            Let&apos;s work together
          </h1>
          <p
            className="text-xl leading-relaxed"
            style={{ color: "var(--muted)" }}>
            Ready to build your own e‑commerce platform? I create full‑stack
            solutions with the same quality and attention to detail you see
            here.
          </p>
        </div>

        {/* Main CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-16 p-8 rounded-2xl border text-center"
          style={{
            background: "var(--card)",
            borderColor: "var(--border)",
          }}>
          <h2
            className="text-2xl font-semibold mb-4"
            style={{ color: "var(--fg)" }}>
            Custom e‑commerce development
          </h2>
          <p
            className="text-lg mb-6"
            style={{ color: "var(--muted)" }}>
            If you&apos;d like a webshop with similar or identical capabilities
            to Fashion Foundry, I build complete full‑stack e‑commerce solutions
            from concept to deployment.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="group">
              <Button
                href="https://zsoltmarku.com/pricing"
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="min-w-48 group">
                View pricing & details
                <ExternalLink
                  size={16}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Button>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="group">
              <Button
                href="/"
                variant="secondary"
                size="lg"
                className="min-w-48 group">
                Back to demo
                <ArrowRight
                  size={16}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mb-16">
          <h2
            className="text-3xl font-bold text-center mb-12"
            style={{ color: "var(--fg)" }}>
            What you get
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: "Complete full‑stack solution",
                description:
                  "Frontend, backend, admin panel, and deployment — everything you need for a production‑ready e‑commerce platform.",
              },
              {
                title: "Modern tech stack",
                description:
                  "Built with Next.js, React, TypeScript, and industry‑leading tools for performance, security, and scalability.",
              },
              {
                title: "Custom design & features",
                description:
                  "Tailored to your brand and business requirements with unique functionality that sets you apart.",
              },
              {
                title: "Ongoing support",
                description:
                  "Post‑launch maintenance, updates, and feature additions to keep your platform competitive.",
              },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group p-6 rounded-xl border transition-all duration-300"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                }}>
                <h3
                  className="text-lg font-semibold mb-3"
                  style={{ color: "var(--fg)" }}>
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--muted)" }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center p-8 rounded-2xl border"
          style={{
            background: "var(--card)",
            borderColor: "var(--border)",
          }}>
          <h2
            className="text-2xl font-semibold mb-4"
            style={{ color: "var(--fg)" }}>
            Ready to get started?
          </h2>
          <p
            className="text-lg mb-6"
            style={{ color: "var(--muted)" }}>
            Get transparent pricing, timeline estimates, and project details.
          </p>
          <div className="flex justify-center">
            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="group">
              <Button
                href="https://zsoltmarku.com/contact"
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="min-w-48 group">
                Get your quote
                <ExternalLink
                  size={16}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </Container>
  );
}
