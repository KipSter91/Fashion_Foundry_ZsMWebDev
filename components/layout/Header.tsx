"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ShoppingCart, Sun, Moon } from "lucide-react";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";

export default function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { getTotalItems } = useCart();
  const [term, setTerm] = useState("");
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  // Prevent hydration mismatch by only showing cart count after mount
  const cartItemCount = mounted ? getTotalItems() : 0;

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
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
          <nav
            className="hidden md:flex items-center gap-4 text-sm"
            style={{ color: "var(--muted)" }}>
            <Link
              href="/products"
              className="hover:text-black dark:hover:text-white">
              Catalog
            </Link>
            <Link
              href="/about"
              className="hover:text-black dark:hover:text-white">
              About
            </Link>
            <Link
              href="/contact"
              className="hover:text-black dark:hover:text-white">
              Contact
            </Link>
          </nav>
        </div>
        {/* Search */}
        <div className="flex-1 hidden sm:flex">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = term.trim();
              if (q) router.push(`/products?q=${encodeURIComponent(q)}`);
              else router.push("/products");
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
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1 text-sm hover:opacity-80 relative">
            <ShoppingCart size={18} />
            <span className="hidden sm:inline">Cart</span>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                {cartItemCount > 99 ? "99+" : cartItemCount}
              </span>
            )}
          </Link>
          <button
            aria-label="Toggle theme"
            className="rounded-md border px-2 py-1 text-sm"
            style={{ borderColor: "var(--border)" }}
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
          </button>
          <SignedOut>
            <SignInButton mode="modal">
              <button
                className="rounded-md border px-2 py-1 text-sm"
                style={{ borderColor: "var(--border)" }}>
                Sign in
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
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
              }}>
              <UserButton.MenuItems>
                <UserButton.Link
                  label="Order History"
                  labelIcon={<ShoppingCart size={16} />}
                  href="/profile"
                />
              </UserButton.MenuItems>
            </UserButton>
          </SignedIn>
        </div>
      </div>
    </header>
  );
}
