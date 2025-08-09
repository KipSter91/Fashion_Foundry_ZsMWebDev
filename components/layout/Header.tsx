"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ShoppingCart, Sun, Moon } from "lucide-react";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";

export default function Header() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { getTotalItems } = useCart();

  // Prevent hydration mismatch by only showing cart count after mount
  const cartItemCount = mounted ? getTotalItems() : 0;

  useEffect(() => setMounted(true), []);
  return (
    <header
      className="sticky top-0 z-40 w-full border-b"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}>
      <div
        className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between"
        style={{ color: "var(--fg)" }}>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="font-semibold text-lg">
            Fashion Foundry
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
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }>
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
