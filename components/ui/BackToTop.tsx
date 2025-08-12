"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full shadow-lg backdrop-blur-md transition-all duration-500 ease-out hover:scale-105 hover:shadow-xl active:scale-95 ${
        isVisible
          ? "opacity-80 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
      style={{
        background: "color-mix(in oklab, var(--accent) 85%, transparent)",
        color: "white",
        border: "1px solid color-mix(in oklab, var(--accent) 30%, transparent)",
      }}
      aria-label="Back to top">
      <ArrowUp
        size={18}
        className="mx-auto"
      />
    </button>
  );
}
