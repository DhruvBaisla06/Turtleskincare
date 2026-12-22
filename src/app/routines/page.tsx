"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ROUTINES, PRODUCTS } from "@/lib/constants";
import { useProductAdminStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
  fadeLeft,
  fadeRight,
} from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

const routineVisuals = [
  "/images/skin-motion.jpg",
  "/images/hero-jar.jpg",
  "/images/macro-skin.jpg",
  "/images/hand-jar.jpg",
  "/images/hero-hair.jpg",
];

export default function RoutinesPage() {
  const overrides = useProductAdminStore((s) => s.overrides);
  const customProducts = useProductAdminStore((s) => s.customProducts);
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
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey="routines"
              fallback="/images/hand-jar.jpg"
              alt="Turtle Skincare Routines"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#DFC8AC] mb-3">
                CURATED RITUALS · 04 SETS
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                Simple habits. Effortless{" "}
                <em className="italic text-[#DFC8AC]">glow.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Numbered Editorial Routine Splits */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24 space-y-20">
        {ROUTINES.map((routine, i) => {
          const totalPrice = routine.steps.reduce((acc, step) => {
            const product = getProduct(step.productId);
            return acc + (product?.sellingPrice ?? 0);
          }, 0);

          const isEven = i % 2 === 0;

          return (
            <div key={routine.id} className="pt-8 border-t border-brown/12">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] text-muted mb-8">
                <span className="text-copper-deep font-semibold">0{i + 1}</span>
                <span>{routine.steps.length} STEPS · {routine.skinTypes[0]}</span>
              </div>

              <div className="grid lg:grid-cols-12 gap-10 items-center">
                {/* Visual */}
                <AnimateOnScroll
                  variants={isEven ? fadeLeft : fadeRight}
                  className={`lg:col-span-5 ${isEven ? "" : "lg:order-2"}`}
                >
                  <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-brown/10 shadow-[0_20px_50px_rgba(62,49,45,0.12)] group">
                    <Image
                      src={routineVisuals[i % routineVisuals.length]}
                      alt={routine.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#332722]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs font-mono text-[#F8F1E7]">
                      <span>COMPLETE SET</span>
                      <span className="text-base font-sans font-semibold text-[#DFC8AC]">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>
                  </div>
                </AnimateOnScroll>

                {/* Steps & Copy */}
                <div className={`lg:col-span-7 ${isEven ? "" : "lg:order-1"}`}>
                  <AnimateOnScroll>
                    <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown mb-4">
                      {routine.name}
                    </h2>
                    <p className="text-base text-brown-light leading-relaxed mb-8 max-w-xl">
                      {routine.description}
                    </p>
                  </AnimateOnScroll>

                  <StaggerOnScroll className="space-y-3 mb-8">
                    {routine.steps.map((step) => {
                      const product = getProduct(step.productId);
                      return (
                        <StaggerItem key={step.order}>
                          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#DFC8AC]/85 border border-brown/10 hover:border-copper/60 transition-colors">
                            <div className="flex items-center gap-4 min-w-0">
                              <span className="w-8 h-8 rounded-full bg-[#DFC8AC]/70 border border-brown/10 text-xs font-mono font-medium text-brown flex items-center justify-center shrink-0">
                                0{step.order}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-brown">
                                  {step.title}
                                </p>
                                <p className="text-xs text-brown-light truncate">
                                  {product?.name}
                                </p>
                              </div>
                            </div>
                            <span className="text-sm font-semibold text-brown shrink-0">
                              {formatPrice(product?.sellingPrice ?? 0)}
                            </span>
                          </div>
                        </StaggerItem>
                      );
                    })}
                  </StaggerOnScroll>

                  <Link
                    href={`/routines/${routine.slug}`}
                    className="btn-pill bg-brown text-ivory px-7 py-3.5 hover:bg-[#332722]"
                  >
                    Explore & Buy Routine
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
