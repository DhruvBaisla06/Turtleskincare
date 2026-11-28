"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export function BestsellersSection() {
  const bestsellers = PRODUCTS.filter((p) => p.isBestseller);

  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted mb-4">
              <span className="text-brown font-medium">05 / 08</span>
              <span className="w-10 h-px bg-brown/20" />
              <span className="text-copper-deep">MOST LOVED</span>
            </div>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
              THE COLLECTION.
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

        <StaggerOnScroll className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-16">
          {bestsellers.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
