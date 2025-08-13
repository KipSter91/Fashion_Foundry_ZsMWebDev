"use client";
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg" | "xl";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  quickHover?: boolean; // apply standard hover transform classes natively
}

type AnchorProps = CommonProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };
type NativeButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
export type ButtonProps = AnchorProps | NativeButtonProps;

const variantClasses: Record<Variant, string> = {
  primary:
    "text-white shadow-sm hover:shadow-md focus-visible:ring-[var(--accent)] will-change-transform",
  secondary:
    "border border-[var(--border)] text-[var(--fg)] bg-[color-mix(in_oklab,var(--fg)_4%,transparent)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
  ghost:
    "text-[var(--fg)] hover:bg-[color-mix(in_oklab,var(--fg)_6%,transparent)]",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5 rounded-lg",
  md: "text-sm px-4 py-2 rounded-lg",
  lg: "text-base px-6 py-3 rounded-xl",
  xl: "text-lg px-8 py-4 rounded-xl",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none gap-2";
  return cn(base, sizeClasses[size], variantClasses[variant], className);
}

export const Button = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    href,
    style,
    quickHover,
    ...props
  },
  ref
) {
  const classes = buttonClasses({ variant, size, className });

  const mergedStyle: React.CSSProperties | undefined =
    variant === "primary"
      ? {
          background:
            "linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 80%, #000))",
          ...style,
        }
      : style;

  const hoverEnhance = quickHover
    ? "transition-transform will-change-transform hover:-translate-y-0.5 hover:scale-[1.03] active:scale-[0.97]"
    : "";

  if (href) {
    const anchorProps = props as React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <Link
        href={href}
        className={cn(classes, hoverEnhance)}
        style={mergedStyle}
        ref={ref as React.Ref<HTMLAnchorElement>}
        {...anchorProps}
      />
    );
  }

  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      className={cn(classes, hoverEnhance)}
      style={mergedStyle}
      {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    />
  );
});
Button.displayName = "Button";
