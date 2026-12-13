"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useProductAdminStore, useSearchStore } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll } from "@/components/ui/motion";

export function RecommendationsSection() {
  const recentSearches = useSearchStore((s) => s.recentSearches);
  const clearSearches = useSearchStore((s) => s.clearSearches);
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const recommended = useMemo(() => {
    if (!mounted || recentSearches.length === 0) return [];
    const activeCatalog = [...customProducts, ...PRODUCTS].filter(
      (p) => !overrides[p.id]?.deleted
    );

    const scored = activeCatalog.map((product) => {
      const ov = overrides[product.id];
      const name = (ov?.name ?? product.name).toLowerCase();
      const category = product.category.toLowerCase();
      const skinTypes = product.skinTypes.join(" ").toLowerCase();
      const details = `${product.shortDescription} ${product.description} ${product.ingredients} ${product.benefits.join(" ")}`.toLowerCase();

      let score = 0;
      recentSearches.forEach((rawTerm, idx) => {
        const recencyBoost = Math.max(1, recentSearches.length - idx);
        const tokens = rawTerm
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 2);
        for (const token of tokens) {
          if (name.includes(token)) score += 5 * recencyBoost;
          if (category.includes(token) || skinTypes.includes(token)) score += 3 * recencyBoost;
          if (details.includes(token)) score += 2 * recencyBoost;
        }
      });

      return { product, score };
    });

    const matches = scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.product);

    if (matches.length >= 4) return matches.slice(0, 4);

    // Fill remaining slots with bestsellers not already matched
    const matchIds = new Set(matches.map((m) => m.id));
    const fillers = activeCatalog.filter(
      (p) => !matchIds.has(p.id) && (overrides[p.id]?.isBestseller ?? p.isBestseller)
    );
    return [...matches, ...fillers].slice(0, 4);
  }, [mounted, recentSearches, customProducts, overrides]);

  if (!mounted || recentSearches.length === 0 || recommended.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-24 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              RECOMMENDED FOR YOU
            </p>
            <h2 className="font-serif font-light uppercase text-3xl sm:text-4xl text-brown tracking-tight">
              PICKED FROM YOUR SEARCHES.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {recentSearches.slice(0, 4).map((term) => (
              <Link
                key={term}
                href={`/shop?q=${encodeURIComponent(term)}`}
                className="px-3 py-1 rounded-full bg-alabaster border border-brown/12 text-[11px] text-brown hover:border-copper-deep transition-colors"
              >
                “{term}”
              </Link>
            ))}
            <button
              type="button"
              onClick={clearSearches}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] text-muted hover:text-brown cursor-pointer"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          </div>
        </AnimateOnScroll>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {recommended.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href={`/shop?q=${encodeURIComponent(recentSearches[0])}`}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
          >
            Explore More Like “{recentSearches[0]}”
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
