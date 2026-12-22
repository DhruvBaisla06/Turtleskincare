"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTINES, PRODUCTS } from "@/lib/constants";
import { useProductAdminStore, useSiteContentStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export function RoutinesSection() {
  const overrides = useProductAdminStore((s) => s.overrides);
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const routinesHeading = useSiteContentStore((s) => s.siteContent.routinesHeading);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getProduct = (productId: string) => {
    const base = [...customProducts, ...PRODUCTS].find((p) => p.id === productId);
    if (!base) return undefined;
    const ov = mounted ? overrides[base.id] : undefined;
    if (ov?.deleted) return undefined;
    return {
      ...base,
      name: ov?.name ?? base.name,
      sellingPrice: ov?.sellingPrice ?? base.variants[0].sellingPrice,
    };
  };

  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-copper-deep mb-3">
              CURATED RITUALS
            </p>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
              {mounted ? routinesHeading : "SKINCARE ROUTINES."}
            </h2>
          </div>
          <Link
            href="/routines"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
          >
            All Routines
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </AnimateOnScroll>

        <StaggerOnScroll className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ROUTINES.map((routine, i) => {
            const totalPrice = routine.steps.reduce((acc, step) => {
              const product = getProduct(step.productId);
              return acc + (product?.sellingPrice ?? 0);
            }, 0);

            return (
              <StaggerItem key={routine.id}>
                <Link href={`/routines/${routine.slug}`} className="group block h-full">
                  <div className="bg-ivory/65 rounded-3xl p-6 border border-brown/10 h-full flex flex-col justify-between transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl">
                    <div>
                      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-muted mb-6">
                        <span className="text-copper-deep font-semibold">
                          0{i + 1}
                        </span>
                        <span>{routine.steps.length} STEPS</span>
                      </div>

                      <h3 className="font-serif text-2xl font-normal uppercase text-brown mb-2.5 leading-snug">
                        {routine.name}
                      </h3>
                      <p className="text-xs text-brown-light leading-relaxed line-clamp-3 mb-6">
                        {routine.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-brown/10 flex items-center justify-between">
                      <span className="text-sm font-semibold text-brown">
                        {formatPrice(totalPrice)}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.14em] text-brown font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                        Shop Set
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
