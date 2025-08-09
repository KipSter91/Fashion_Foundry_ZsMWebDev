import React from "react";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        background: "var(--card)",
        borderColor: "var(--border)",
        color: "var(--fg)",
        borderWidth: 1,
        borderStyle: "solid",
        borderRadius: 12,
      }}>
      {children}
    </div>
  );
}
