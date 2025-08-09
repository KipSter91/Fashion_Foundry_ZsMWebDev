"use client";
import React from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";
interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const Button = React.forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center rounded-md text-sm px-4 py-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
    const styles: Record<Variant, string> = {
      primary:
        "bg-[var(--accent)] text-white hover:opacity-90 focus-visible:ring-[var(--accent)]",
      secondary:
        "border border-[var(--border)] text-[var(--fg)] bg-[color-mix(in_oklab,var(--fg)_4%,transparent)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
      ghost:
        "text-[var(--fg)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
    };
    return (
      <button
        ref={ref}
        className={cn(base, styles[variant], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
