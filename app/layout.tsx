import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { SanityLive } from "@/sanity/lib/live";
import SaleBanner from "@/components/layout/SaleBanner";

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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="light"
      suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
        suppressHydrationWarning>
        <Providers>
          {/* Global sale banner */}
          {/* Server component: fetches active banner from Sanity */}
          <SaleBanner />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <SanityLive />
        </Providers>
      </body>
    </html>
  );
}
