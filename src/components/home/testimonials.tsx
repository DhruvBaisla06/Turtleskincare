"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";
import { TESTIMONIALS, PRODUCTS } from "@/lib/constants";
import { useSiteContentStore } from "@/lib/store";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export function TestimonialsSection() {
  const reviewsHeading = useSiteContentStore((s) => s.siteContent.reviewsHeading);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="text-center mb-14">
          <p className="text-[10px] uppercase tracking-[0.22em] text-copper-deep mb-3">
            COMMUNITY NOTES
          </p>
          <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
            {mounted ? reviewsHeading : "LOVED BY REAL SKIN."}
          </h2>
        </AnimateOnScroll>

        <StaggerOnScroll className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TESTIMONIALS.slice(0, 3).map((review) => {
            const matchedProduct = PRODUCTS.find(
              (p) =>
                p.name.toLowerCase() === review.product.toLowerCase() ||
                p.name.toLowerCase().includes(review.product.toLowerCase()) ||
                review.product.toLowerCase().includes(p.name.toLowerCase())
            );

            return (
              <StaggerItem key={review.id}>
                <div className="bg-ivory/65 rounded-3xl p-7 border border-brown/10 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 mb-5">
                      {Array.from({ length: review.rating }).map((_, si) => (
                        <Star
                          key={si}
                          className="w-3.5 h-3.5 fill-copper text-copper"
                        />
                      ))}
                    </div>
                    <p className="font-serif text-lg text-brown leading-relaxed mb-6">
                      &ldquo;{review.text}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-brown/10">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-sand text-brown flex items-center justify-center text-[11px] font-semibold shrink-0">
                        {review.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-brown truncate">
                          {review.name}
                        </p>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-muted truncate">
                          {review.product}
                        </p>
                      </div>
                    </div>

                    {matchedProduct && (
                      <Link
                        href={`/shop/${matchedProduct.slug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brown text-ivory text-[10px] font-medium uppercase tracking-[0.1em] hover:bg-copper-deep transition-colors shrink-0"
                      >
                        View Product <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
