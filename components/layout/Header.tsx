"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ShoppingCart,
  Sun,
  Moon,
  Menu,
  X,
  Search,
  Package,
} from "lucide-react";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { AnimatePresence, motion } from "framer-motion";

export default function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { getTotalItems } = useCart();
  const [term, setTerm] = useState("");
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Prevent hydration mismatch by only showing cart count after mount
  const cartItemCount = mounted ? getTotalItems() : 0;

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on escape and lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMobileOpen(false);
      };
      document.addEventListener("keydown", onKey);
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
        document.removeEventListener("keydown", onKey);
      };
    }
  }, [mobileOpen]);
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={`sticky top-0 z-40 w-full border-b transition-[background,border-color,box-shadow] duration-200 ${
        scrolled ? "shadow-sm" : ""
      }`}
      style={
        scrolled
          ? {
              background: "color-mix(in oklab, var(--card) 65%, transparent)",
              borderColor:
                "color-mix(in oklab, var(--border) 55%, transparent)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }
          : { background: "var(--card)", borderColor: "var(--border)" }
      }>
      <div
        className="mx-auto max-w-6xl px-4 h-16 flex items-center gap-4"
        style={{ color: "var(--fg)" }}>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="block h-14 w-auto"
            aria-label="Fashion Foundry home">
            {/* Choose logo by current theme to avoid visibility issues */}
            {mounted ? (
              <Image
                src={
                  resolvedTheme === "dark"
                    ? "/logo_white.png"
                    : "/logo_black.png"
                }
                alt="Fashion Foundry"
                width={320}
                height={56}
                className="h-14 w-auto object-contain"
                priority
              />
            ) : (
              // Fallback render before hydration: assume light
              <Image
                src="/logo_black.png"
                alt="Fashion Foundry"
                width={320}
                height={56}
                className="h-14 w-auto object-contain"
                priority
              />
            )}
          </Link>
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="hidden lg:flex items-center gap-4 text-sm"
            style={{ color: "var(--muted)" }}>
            <motion.div
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}>
              <Link
                href="/products"
                className="hover:text-black dark:hover:text-white">
                Catalog
              </Link>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}>
              <Link
                href="/about"
                className="hover:text-black dark:hover:text-white">
                About
              </Link>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}>
              <Link
                href="/contact"
                className="hover:text-black dark:hover:text-white">
                Contact
              </Link>
            </motion.div>
          </motion.nav>
        </div>
        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-1 hidden lg:flex">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = term.trim();
              if (q) {
                router.push(`/products?q=${encodeURIComponent(q)}`);
                setTerm(""); // Clear search term after successful search
              } else {
                router.push("/products");
              }
            }}
            className="w-full max-w-md">
            <div
              className="w-full flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
              }}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 opacity-60">
                <path
                  fillRule="evenodd"
                  d="M10.5 3.75a6.75 6.75 0 104.243 11.956l4.775 4.776a.75.75 0 101.06-1.06l-4.776-4.776A6.75 6.75 0 0010.5 3.75zm-5.25 6.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0z"
                  clipRule="evenodd"
                />
              </svg>
              <input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search products…"
                className="flex-1 bg-transparent outline-none placeholder:opacity-60"
                aria-label="Search products"
              />
              {term && (
                <button
                  type="button"
                  onClick={() => setTerm("")}
                  aria-label="Clear search"
                  className="text-xs opacity-60 hover:opacity-100">
                  Esc
                </button>
              )}
            </div>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="ml-auto flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="inline-flex items-center gap-1 text-sm hover:opacity-80 relative">
            <Link
              href="/cart"
              className="contents">
              <ShoppingCart size={18} />
              <span className="hidden sm:inline">Cart</span>
            </Link>
            {cartItemCount > 0 && (
              <motion.span
                key={cartItemCount}
                initial={{ scale: 0, y: -4, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="absolute -top-1.5 -right-1.5 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-medium border border-white/20"
                style={{
                  background: "var(--accent)",
                  fontSize: "10px",
                  lineHeight: "1",
                }}>
                {cartItemCount > 9 ? "9+" : cartItemCount}
              </motion.span>
            )}
          </motion.div>
          <SignedIn>
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="inline-flex items-center gap-1 text-sm hover:opacity-80">
              <Link
                href="/profile"
                className="contents">
                <Package size={18} />
                <span className="hidden sm:inline">Orders</span>
              </Link>
            </motion.div>
          </SignedIn>
          <motion.button
            aria-label="Toggle theme"
            className="rounded-md border px-2 py-1 text-sm"
            style={{ borderColor: "var(--border)" }}
            whileTap={{ scale: 0.95, rotate: 15 }}
            onClick={() => {
              const html = document.documentElement;
              html.classList.add("theme-transition");
              window.setTimeout(
                () => html.classList.remove("theme-transition"),
                260
              );
              setTheme(resolvedTheme === "dark" ? "light" : "dark");
            }}>
            {mounted &&
              (resolvedTheme === "dark" ? (
                <Sun size={16} />
              ) : (
                <Moon size={16} />
              ))}
          </motion.button>
          <SignedOut>
            <SignInButton mode="modal">
              <motion.button
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="rounded-md border px-2 py-1 text-sm"
                style={{ borderColor: "var(--border)" }}>
                Sign in
              </motion.button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <motion.div whileHover={{ scale: 1.05 }}>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8",
                  },
                }}
                userProfileProps={{
                  additionalOAuthScopes: {
                    google: ["https://www.googleapis.com/auth/gmail.readonly"],
                  },
                }}
              />
            </motion.div>
          </SignedIn>
          {/* Mobile/Tablet hamburger at the far right */}
          <motion.button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="lg:hidden inline-flex items-center justify-center rounded-md border p-2"
            style={{ borderColor: "var(--border)" }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95, rotate: 5 }}
            onClick={() => setMobileOpen((o) => !o)}>
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </motion.button>
        </motion.div>
      </div>

      {/* Mobile/Tablet drawer (only items that don't fit: nav + search) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-40 bg-black/40"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile menu"
              key="panel"
              className="fixed top-0 right-0 z-50 h-dvh w-[80vw] max-w-sm border-l"
              style={{
                background: "var(--card)",
                borderColor: "var(--border)",
              }}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}>
              <div
                className="h-16 px-4 border-b flex items-center justify-between"
                style={{ borderColor: "var(--border)" }}>
                <span className="text-sm opacity-80">Menu</span>
                <button
                  aria-label="Close menu"
                  className="rounded-md border p-2"
                  style={{ borderColor: "var(--border)" }}
                  onClick={() => setMobileOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <div className="px-4 py-4 space-y-6 overflow-y-auto h-[calc(100dvh-4rem)]">
                {/* Search on mobile/tablet */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = term.trim();
                    setMobileOpen(false);
                    if (q) {
                      router.push(`/products?q=${encodeURIComponent(q)}`);
                      setTerm(""); // Clear search term after successful search
                    } else {
                      router.push("/products");
                    }
                  }}>
                  <div
                    className="w-full flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--surface)",
                    }}>
                    <Search
                      size={16}
                      className="opacity-60"
                    />
                    <input
                      value={term}
                      onChange={(e) => setTerm(e.target.value)}
                      placeholder="Search products…"
                      className="flex-1 bg-transparent outline-none placeholder:opacity-60"
                      aria-label="Search products"
                    />
                    {term && (
                      <button
                        type="button"
                        onClick={() => setTerm("")}
                        aria-label="Clear search"
                        className="text-xs opacity-60 hover:opacity-100">
                        Esc
                      </button>
                    )}
                  </div>
                </form>

                <div
                  className="flex flex-col gap-3 text-[15px]"
                  style={{ color: "var(--muted)" }}>
                  <Link
                    href="/products"
                    onClick={() => setMobileOpen(false)}
                    className="hover:text-black dark:hover:text-white">
                    Catalog
                  </Link>
                  <Link
                    href="/about"
                    onClick={() => setMobileOpen(false)}
                    className="hover:text-black dark:hover:text-white">
                    About
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="hover:text-black dark:hover:text-white">
                    Contact
                  </Link>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
