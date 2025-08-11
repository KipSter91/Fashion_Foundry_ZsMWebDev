"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "next-themes";
import React from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground: "var(--card)",
          colorInputBackground: "var(--surface)",
          colorText: "var(--fg)",
          colorTextSecondary: "var(--muted)",
          colorPrimary: "var(--accent)",
          colorDanger: "#ef4444",
          borderRadius: "10px",
          fontFamily: "inherit",
        },
        elements: {
          modalBackdrop: {
            backgroundColor: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(2px)",
          },
          // Generic card (SignIn/SignUp/Profile popups)
          card: {
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--fg)",
            boxShadow: "0 10px 30px rgba(0,0,0,.12)",
          },
          headerTitle: { color: "var(--fg)" },
          headerSubtitle: { color: "var(--muted)" },
          formFieldLabel: { color: "var(--muted)" },
          formFieldInput: {
            background: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--fg)",
          },
          formButtonPrimary: {
            background: "var(--accent)",
            color: "#0b1220",
            border:
              "1px solid color-mix(in oklab, var(--border) 60%, transparent)",
          },
          footerActionLink: { color: "var(--fg)" },
          socialButtonsBlockButton: {
            background: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--fg)",
          },

          // UserButton popover
          userButtonPopoverCard: {
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--fg)",
          },
          userButtonPopoverFooter: {
            borderTop: "1px solid var(--border)",
          },
          userButtonPopoverActionButton: {
            color: "var(--fg)",
          },
          userButtonPopoverActionButtonIcon: {
            color: "var(--muted)",
          },
          userButtonPopoverActionButtonText: {
            color: "var(--muted)",
          },
        },
      }}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        storageKey="ff-theme">
        {children}
      </ThemeProvider>
    </ClerkProvider>
  );
}
