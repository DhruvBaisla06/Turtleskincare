"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Copy, Check, Sparkles, ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useSaleStore, useProductAdminStore } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export default function SalePage() {
  const sale = useSaleStore((s) => s.sale);
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCopy = () => {
    if (!sale.couponCode) return;
    navigator.clipboard?.writeText(sale.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted">
        Loading Sale...
      </div>
    );
  }

  const offerProducts = [...customProducts, ...PRODUCTS].filter(
    (p) => sale.productIds.includes(p.id) && !overrides[p.id]?.deleted
  );

  if (!sale.isActive) {
    return (
      <section className="py-24 px-5 text-center">
        <div className="max-w-lg mx-auto bg-[#E8CFC3] border border-brown/12 rounded-3xl p-10">
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-3">
            TURTLE™ OFFERS
          </p>
          <h1 className="font-serif text-4xl text-brown mb-3">
            No Active Sale Right Now
          </h1>
          <p className="text-sm text-brown-light mb-6">
            Our next curated drop is coming soon. Explore our bestsellers and
            daily routines in the meantime.
          </p>
          <Link href="/shop" className="btn-pill bg-brown text-ivory">
            Browse All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-transparent text-brown pb-24">
      {/* Sale Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-12">
        <AnimateOnScroll>
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#332722] via-[#4D3B31] to-[#332722] text-[#F8F1E7] px-7 sm:px-14 py-12 sm:py-16">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8CFC3]/15 border border-[#E8CFC3]/25 text-[10px] font-mono uppercase tracking-[0.2em] text-[#E8CFC3] mb-4">
                <Sparkles className="w-3 h-3" />
                {sale.badgeText || "LIMITED TIME OFFER"}
              </div>
              <h1 className="font-serif font-light text-4xl sm:text-6xl leading-[1.03] tracking-[-0.02em] mb-4">
                {sale.saleName}{" "}
                <span className="italic text-[#D8A7A1]">{sale.discountText}</span>
              </h1>
              <p className="text-sm sm:text-base text-[#F8F1E7]/80 leading-relaxed max-w-xl mb-7">
                {sale.description}
              </p>

              {sale.couponCode && (
                <div className="inline-flex items-center gap-3 bg-[#F8F1E7] text-brown rounded-full pl-5 pr-2 py-1.5">
                  <span className="text-xs uppercase tracking-[0.14em] text-brown-light">
                    Code:
                  </span>
                  <span className="font-mono font-semibold text-sm tracking-wider">
                    {sale.couponCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 bg-brown text-ivory text-[11px] uppercase tracking-[0.12em] px-4 py-2 rounded-full hover:bg-[#332722] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Offer Products Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
              CURATED SALE PICKS
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-brown">
              Offer Products ({offerProducts.length})
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.16em] text-brown hover:text-copper-deep transition-colors"
          >
            View Full Shop →
          </Link>
        </div>

        {offerProducts.length === 0 ? (
          <p className="text-sm text-brown-light py-10">
            No offer products selected yet. Add products from the{" "}
            <Link href="/admin" className="underline text-brown">
              Admin Panel
            </Link>
            .
          </p>
        ) : (
          <StaggerOnScroll className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14">
            {offerProducts.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerOnScroll>
        )}
      </section>
    </div>
  );
}
