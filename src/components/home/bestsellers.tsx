"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useProductAdminStore, useSiteContentStore } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll } from "@/components/ui/motion";

export function BestsellersSection() {
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const bestsellersHeading = useSiteContentStore((s) => s.siteContent.bestsellersHeading);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const allProducts = mounted ? [...customProducts, ...PRODUCTS] : [...PRODUCTS];
  const bestsellers = allProducts.filter((p) => {
    const ov = mounted ? overrides[p.id] : undefined;
    if (ov?.deleted) return false;
    return ov?.isBestseller ?? p.isBestseller;
  });
  const trackItems = [...bestsellers, ...bestsellers];
  const trackRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const offsetRef = useRef<number | null>(null);

  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const el = trackRef.current;
      if (el) {
        const halfWidth = el.scrollWidth / 2;
        if (offsetRef.current === null && halfWidth > 0) {
          offsetRef.current = -halfWidth;
        }
        if (!isPaused && halfWidth > 0 && offsetRef.current !== null) {
          offsetRef.current += 48 * dt; // smooth left-to-right slide
          if (offsetRef.current >= 0) {
            offsetRef.current -= halfWidth;
          }
          el.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused]);

  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted mb-4">
              <span className="text-brown font-medium">05 / 08</span>
              <span className="w-10 h-px bg-brown/20" />
              <span className="text-copper-deep">MOST LOVED</span>
            </div>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
              {mounted ? bestsellersHeading : "THE COLLECTION."}
            </h2>
          </div>
          <Link
            href="/bestsellers"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
          >
            View All Bestsellers
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </AnimateOnScroll>
      </div>

      {/* Full-bleed Continuous Horizontal Card Slider (D'YOU style, pauses on hover) */}
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          ref={trackRef}
          className="flex w-max gap-5 sm:gap-7 will-change-transform"
        >
          {trackItems.map((product, idx) => (
            <div
              key={`${product.id}-${idx}`}
              className="w-[250px] sm:w-[280px] lg:w-[310px] shrink-0"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
