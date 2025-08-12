"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Check } from "lucide-react";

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
      {/* Desktop: Show all buttons */}
      <div className="hidden lg:flex flex-wrap gap-2">
        <Link
          href="/products"
          className={`px-4 py-2 rounded-full text-sm transition-all hover:scale-105 ${
            !currentCategory ? "text-white" : "hover:opacity-80"
          }`}
          style={{
            background: !currentCategory ? "var(--accent)" : "var(--surface)",
            color: !currentCategory ? "white" : "var(--fg)",
          }}>
          All Products
        </Link>
        {categories.map((cat) => {
          const slug =
            typeof cat.slug === "string" ? cat.slug : cat.slug.current;
          const isActive = currentCategory === slug;
          return (
            <Link
              key={cat._id}
              href={`/products?category=${slug}`}
              className={`px-4 py-2 rounded-full text-sm transition-all hover:scale-105 ${
                isActive ? "text-white" : "hover:opacity-80"
              }`}
              style={{
                background: isActive ? "var(--accent)" : "var(--surface)",
                color: isActive ? "white" : "var(--fg)",
              }}>
              {cat.title}
            </Link>
          );
        })}
      </div>

      {/* Mobile/Tablet: Show dropdown */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors"
          style={{
            background: "var(--surface)",
            color: "var(--fg)",
            border: `1px solid var(--border)`,
          }}>
          <span>{getCurrentCategoryTitle()}</span>
          <ChevronDown
            size={16}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div
            className="absolute top-full left-0 right-0 mt-1 py-2 rounded-lg shadow-lg border z-50 max-h-64 overflow-y-auto"
            style={{
              background: "var(--card)",
              borderColor: "var(--border)",
            }}>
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
            {categories.map((cat) => {
              const slug =
                typeof cat.slug === "string" ? cat.slug : cat.slug.current;
              const isActive = currentCategory === slug;
              return (
                <Link
                  key={cat._id}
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
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
