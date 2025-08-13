import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ConditionalLayout from "@/components/ConditionalLayout";
import { SanityLive } from "@/sanity/lib/live";
import SaleBanner from "@/components/layout/SaleBanner";
import { BackToTop } from "@/components/ui/BackToTop";
import { headers } from "next/headers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fashion Foundry",
  description:
    "Modern fashion storefront demo with Next.js, Clerk, Sanity, Stripe",
  icons: {
    icon: "/logo_black.png",
    shortcut: "/logo_black.png",
    apple: "/logo_black.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isStudio = pathname.startsWith("/studio");

  return (
    <html
      lang="en"
      className="light"
      suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen ${isStudio ? "" : "flex flex-col"}`}
        suppressHydrationWarning>
        <ConditionalLayout saleBanner={!isStudio ? <SaleBanner /> : undefined}>
          {children}
        </ConditionalLayout>
        {!isStudio && <SanityLive />}
        {!isStudio && <BackToTop />}
      </body>
    </html>
  );
}
