import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { TurtleCursor } from "@/components/ui/turtle-cursor";
import { IntroLoader } from "@/components/ui/intro-loader";
import { SalePopup } from "@/components/ui/sale-popup";
import { AtlasSync } from "@/components/ui/atlas-sync";

export const metadata: Metadata = {
  title: "TURTLE™ — Skin, Considered.",
  description:
    "Affordable luxury skincare for young India. Your Skin. Your Rules. Your Turtle.",
  keywords: [
    "turtle skincare",
    "luxury affordable skincare india",
    "skincare routines",
    "radiant skincare",
    "sunscreen",
    "serum",
    "moisturiser",
  ],
  openGraph: {
    title: "TURTLE™ — Skin, Considered.",
    description: "Affordable luxury skincare for young India.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..800&family=Caprasimo&family=Cinzel+Decorative:wght@400;700&family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Nunito+Sans:ital,opsz,wght@0,6..12,300..700;1,6..12,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-porcelain text-brown">
        <AtlasSync />
        <IntroLoader />
        <SmoothScroll />
        <TurtleCursor />
        <Suspense fallback={<div className="h-20 bg-porcelain" />}>
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <Suspense fallback={null}>
          <SalePopup />
        </Suspense>
      </body>
    </html>
  );
}
