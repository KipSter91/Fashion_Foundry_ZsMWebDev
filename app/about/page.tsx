"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import {
  SiNextdotjs,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiSanity,
  SiClerk,
  SiStripe,
  SiFramer,
  SiVercel,
} from "react-icons/si";

const techFeatures = [
  {
    icon: SiNextdotjs,
    title: "Next.js 15",
    description:
      "App Router, server rendering, middleware, and production-ready routing",
  },
  {
    icon: SiReact,
    title: "React 19",
    description: "Modern React patterns for interactive, high-performance UI",
  },
  {
    icon: SiTypescript,
    title: "TypeScript",
    description:
      "Type-safe code across the stack for reliability and maintainability",
  },
  {
    icon: SiTailwindcss,
    title: "Tailwind CSS",
    description:
      "Utility-first styling with a consistent design system and themes",
  },
  {
    icon: SiFramer,
    title: "Framer Motion",
    description:
      "Smooth page and component animations for a polished experience",
  },
  {
    icon: SiSanity,
    title: "Sanity CMS",
    description: "Headless CMS with structured content and live updates",
  },
  {
    icon: SiClerk,
    title: "Clerk",
    description: "Secure authentication, user profiles, and session management",
  },
  {
    icon: SiStripe,
    title: "Stripe",
    description: "Checkout, webhooks, and payment processing in test mode",
  },
  {
    icon: SiVercel,
    title: "Vercel",
    description:
      "Fast deployments, edge network, and first-class Next.js hosting",
  },
];

export default function AboutPage() {
  return (
    <Container className="py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-6"
            style={{ color: "var(--fg)" }}>
            About Fashion Foundry
          </h1>
          <p
            className="text-xl leading-relaxed"
            style={{ color: "var(--muted)" }}>
            A complete full‑stack product demo that showcases modern e‑commerce
            execution: a polished landing page and webshop, a real CMS‑backed
            admin surface, and production‑grade integrations.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-16 p-8 rounded-2xl border"
          style={{
            background: "var(--card)",
            borderColor: "var(--border)",
          }}>
          <h2
            className="text-2xl font-semibold mb-4"
            style={{ color: "var(--fg)" }}>
            Complete product demo
          </h2>
          <div
            className="space-y-4 text-lg"
            style={{ color: "var(--muted)" }}>
            <p>
              Fashion Foundry is an end‑to‑end full‑stack e‑commerce solution
              that demonstrates the complete spectrum of modern web development.
              A refined customer‑facing UI is paired with a robust backend and
              convenient administrative tools.
            </p>
            <p>
              From a clean landing page through a production‑style webshop,
              every piece is crafted to highlight professional standards. The
              platform includes Sanity Studio for content and admin, enabling
              live product updates, inventory management, and order history.
            </p>
            <div
              className="p-4 rounded-lg"
              style={{ background: "var(--surface)" }}>
              <h3
                className="font-semibold mb-2"
                style={{ color: "var(--accent)" }}>
                Test payment (for the demo)
              </h3>
              <p className="font-mono text-sm">
                Card: <span className="font-bold">4242 4242 4242 4242</span> •
                Expiry: <span className="font-bold">03/33</span> • CVC:{" "}
                <span className="font-bold">333</span>
              </p>
              <p className="text-sm mt-2">
                Use these test credentials to walk through the complete checkout
                flow end‑to‑end.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-3xl font-bold text-center mb-12"
            style={{ color: "var(--fg)" }}>
            Technology stack
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {techFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group p-6 rounded-xl border transition-all duration-300"
                style={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                }}>
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                  style={{ background: "var(--accent)" }}>
                  <feature.icon
                    size={24}
                    style={{ color: "white" }}
                  />
                </div>
                <h3
                  className="text-lg font-semibold mb-2"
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
        </div>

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
            Key capabilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ color: "var(--accent)" }}>
                End‑to‑end e‑commerce
              </h3>
              <ul
                className="space-y-1 text-sm"
                style={{ color: "var(--muted)" }}>
                <li>• Integrated landing page and webshop</li>
                <li>• Product catalog with advanced filtering</li>
                <li>• Real‑time shopping cart</li>
                <li>• Secure checkout with Stripe</li>
                <li>• Authentication and user profiles</li>
                <li>• Order management and history</li>
              </ul>
            </div>
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ color: "var(--accent)" }}>
                Administration & backend
              </h3>
              <ul
                className="space-y-1 text-sm"
                style={{ color: "var(--muted)" }}>
                <li>• Sanity Studio admin interface</li>
                <li>• Real‑time content management</li>
                <li>• Product and inventory management</li>
                <li>• Order management and history</li>
                <li>• Media and asset pipeline</li>
                <li>• Structured data with live preview</li>
              </ul>
            </div>
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ color: "var(--accent)" }}>
                Modern development standards
              </h3>
              <ul
                className="space-y-1 text-sm"
                style={{ color: "var(--muted)" }}>
                <li>• Responsive design across devices</li>
                <li>• Dark/light theme with smooth transitions</li>
                <li>• Framer Motion animations</li>
                <li>• SEO and performance optimizations</li>
                <li>• TypeScript type safety</li>
                <li>• Modern React patterns and hooks</li>
              </ul>
            </div>
            <div>
              <h3
                className="font-semibold mb-2"
                style={{ color: "var(--accent)" }}>
                Full‑stack architecture
              </h3>
              <ul
                className="space-y-1 text-sm"
                style={{ color: "var(--muted)" }}>
                <li>• Next.js with server‑side rendering</li>
                <li>• Headless CMS architecture</li>
                <li>• Real‑time data synchronization</li>
                <li>• Secure API endpoints and webhooks</li>
                <li>• State management with Zustand</li>
                <li>• Production‑ready deployment</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </Container>
  );
}
