"use client";

import { usePathname } from "next/navigation";
import { Providers } from "@/components/Providers";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function ConditionalLayout({
  children,
  saleBanner,
}: {
  children: React.ReactNode;
  saleBanner?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isStudio = pathname.startsWith("/studio");

  if (isStudio) {
    // Studio: csak a children, semmi layout
    return <>{children}</>;
  }

  // Normál oldalak: teljes layout
  return (
    <Providers>
      {saleBanner}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </Providers>
  );
}
