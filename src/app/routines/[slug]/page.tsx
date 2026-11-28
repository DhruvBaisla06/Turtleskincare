"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, ShoppingBag, ArrowUpRight } from "lucide-react";
import { ROUTINES, PRODUCTS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
} from "@/components/ui/motion";

const routineVisuals: Record<string, string> = {
  "morning-glow-routine": "/images/skin-motion.jpg",
  "night-repair-routine": "/images/hero-jar.jpg",
  "hydration-boost-routine": "/images/macro-skin.jpg",
  "acne-care-routine": "/images/hand-jar.jpg",
};

function RoutineDetailContent() {
  const params = useParams();
  const slug = params.slug as string;
  const routine = ROUTINES.find((r) => r.slug === slug);
  const addItem = useCartStore((s) => s.addItem);

  if (!routine) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
        <div>
          <h1 className="font-serif text-3xl text-[#F7F0E8] mb-3">
            Routine not found
          </h1>
          <Link
            href="/routines"
            className="btn-pill bg-[#F7F0E8] text-[#160E0B] mt-4 inline-flex"
          >
            View All Routines
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = routine.steps.reduce((acc, step) => {
    const product = PRODUCTS.find((p) => p.id === step.productId);
    return acc + (product?.variants[0].sellingPrice ?? 0);
  }, 0);

  const totalMrp = routine.steps.reduce((acc, step) => {
    const product = PRODUCTS.find((p) => p.id === step.productId);
    return acc + (product?.variants[0].mrp ?? 0);
  }, 0);

  const handleBuyRoutine = () => {
    routine.steps.forEach((step) => {
      const product = PRODUCTS.find((p) => p.id === step.productId);
      if (product) {
        const v = product.variants[0];
        addItem({
          productId: product.id,
          variantId: v.id,
          name: product.name,
          size: v.size,
          price: v.sellingPrice,
          mrp: v.mrp,
          image: product.images[0],
        });
      }
    });
  };

  return (
    <div className="bg-transparent text-brown pb-24">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-5">
        <nav className="flex items-center gap-1.5 text-xs font-mono text-muted">
          <Link href="/" className="hover:text-[#F7F0E8] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/routines" className="hover:text-[#F7F0E8] transition-colors">
            Routines
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#F7F0E8]">{routine.name}</span>
        </nav>
      </div>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
        <AnimateOnScroll className="grid lg:grid-cols-12 gap-10 items-center mb-16">
          <div className="lg:col-span-5 relative aspect-[4/5] rounded-3xl overflow-hidden border border-white/10">
            <Image
              src={routineVisuals[routine.slug] || "/images/hero-jar.jpg"}
              alt={routine.name}
              fill
              priority
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F0B44C] mb-3">
              CURATED RITUAL · {routine.steps.length} STEPS
            </p>
            <h1 className="font-serif font-normal text-4xl sm:text-6xl leading-[1.02] tracking-[-0.03em] text-[#F7F0E8] mb-5">
              {routine.name}
            </h1>
            <p className="text-base sm:text-lg text-brown-light leading-relaxed mb-6 max-w-xl">
              {routine.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-8">
              {routine.skinTypes.map((st) => (
                <span
                  key={st}
                  className="bg-[#160E0B]/70 border border-white/12 text-[#D8C7BA] text-[11px] font-mono uppercase tracking-[0.14em] px-4 py-1.5 rounded-full"
                >
                  {st}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted">
                  COMPLETE ROUTINE
                </p>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-3xl font-semibold text-[#F7F0E8]">
                    {formatPrice(totalPrice)}
                  </span>
                  {totalMrp > totalPrice && (
                    <span className="text-base text-muted line-through">
                      {formatPrice(totalMrp)}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleBuyRoutine}
                className="btn-pill bg-[#F7F0E8] text-[#160E0B] px-8 py-4 hover:bg-[#F5C451]"
              >
                <ShoppingBag className="w-4 h-4" />
                Buy Complete Routine
              </button>
            </div>
          </div>
        </AnimateOnScroll>

        {/* Steps */}
        <StaggerOnScroll className="space-y-4">
          {routine.steps.map((step) => {
            const product = PRODUCTS.find((p) => p.id === step.productId);
            return (
              <StaggerItem key={step.order}>
                <div className="bg-[#160E0B]/75 border border-white/10 rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-start gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-[#38241C] border border-white/15 text-[#F0B44C] font-mono text-sm flex items-center justify-center shrink-0">
                      0{step.order}
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl text-[#F7F0E8] mb-1">
                        {step.title}
                      </h3>
                      <p className="text-sm text-brown-light max-w-xl">
                        {step.instruction}
                      </p>
                    </div>
                  </div>

                  {product && (
                    <Link
                      href={`/shop/${product.slug}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-[#2B1B15]/80 border border-white/10 hover:border-[#F0B44C]/50 transition-colors shrink-0 sm:min-w-[260px]"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#F7F0E8]">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted">
                          {product.variants[0].size} ·{" "}
                          {formatPrice(product.variants[0].sellingPrice)}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#F0B44C]" />
                    </Link>
                  )}
                </div>
              </StaggerItem>
            );
          })}
        </StaggerOnScroll>
      </section>
    </div>
  );
}

export default function RoutineDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-muted">
          Loading...
        </div>
      }
    >
      <RoutineDetailContent />
    </Suspense>
  );
}
