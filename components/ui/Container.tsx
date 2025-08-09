import React from "react";

export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{ maxWidth: 1152, marginInline: "auto", paddingInline: 16 }}>
      {children}
    </div>
  );
}
