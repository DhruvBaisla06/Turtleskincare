"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ROUTINES, PRODUCTS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/motion";

export function RoutinesSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-copper-deep mb-3">
              CURATED RITUALS
            </p>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
              SKINCARE ROUTINES.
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

        {/* Center Scroll-Driven Vertical Timeline (Compact Alternating Left / Right on Desktop) */}
        <div ref={timelineRef} className="relative pl-10 lg:pl-0">
          {/* Static center/left background rail */}
          <div className="absolute left-4 lg:left-1/2 lg:-translate-x-1/2 top-2 bottom-2 w-[3px] bg-brown/15 rounded-full" />
          {/* Animated glowing scroll progress rail */}
          <motion.div
            style={{ scaleY }}
            className="origin-top absolute left-4 lg:left-1/2 lg:-translate-x-1/2 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-[#D99E1E] via-[#E5AF28] to-[#6B1D34] shadow-[0_0_18px_rgba(217,158,30,0.85)] will-change-transform"
          />

          <div className="space-y-8 lg:space-y-10">
            {ROUTINES.map((routine, i) => {
              const totalPrice = routine.steps.reduce((acc, step) => {
                const product = PRODUCTS.find((p) => p.id === step.productId);
                return acc + (product?.variants[0].sellingPrice ?? 0);
              }, 0);
              // 1st (i=0) & 3rd (i=2) on RIGHT; 2nd (i=1) & 4th (i=3) on LEFT
              const isRight = i % 2 === 0;

              const cardContent = (
                <motion.div
                  initial={{ opacity: 0, x: isRight ? 24 : -24, y: 14 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full lg:max-w-[430px] bg-ivory/90 rounded-2xl p-5 border border-brown/12 shadow-[0_10px_28px_rgba(45,31,24,0.06)] hover:border-[#E2AE3C]/70 transition-colors"
                >
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.18em] text-copper-deep font-semibold mb-1">
                        <Sparkles className="w-3 h-3" />
                        0{i + 1} · {routine.skinTypes[0]}
                      </p>
                      <h3 className="font-serif text-xl sm:text-2xl font-normal text-brown leading-snug">
                        {routine.name}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-alabaster border border-brown/12 text-[11px] font-mono text-brown font-medium shrink-0">
                      {routine.steps.length} Steps · {formatPrice(totalPrice)}
                    </span>
                  </div>

                  <p className="text-xs text-brown-light leading-relaxed line-clamp-2 mb-3.5">
                    {routine.description}
                  </p>

                  {/* Compact Steps & Products */}
                  <div className="space-y-1.5 py-3 border-y border-brown/10 mb-3.5">
                    {routine.steps.map((step) => {
                      const product = PRODUCTS.find((p) => p.id === step.productId);
                      return (
                        <div
                          key={`${routine.id}-${step.order}`}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0 text-brown-light">
                            <CheckCircle2 className="w-3 h-3 text-[#B57B14] shrink-0" />
                            <span className="font-medium text-brown shrink-0">
                              0{step.order} {step.title}:
                            </span>
                            <span className="truncate">{product?.name}</span>
                          </span>
                          {product && (
                            <span className="font-mono text-[10px] text-copper-deep shrink-0">
                              {formatPrice(product.variants[0].sellingPrice)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom CTA */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-alabaster border border-brown/10 text-[10px] text-brown-light">
                      {routine.skinTypes[0]}
                    </span>
                    <Link
                      href={`/routines/${routine.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-brown text-ivory text-[10px] uppercase tracking-[0.14em] font-medium hover:bg-copper-deep transition-colors group"
                    >
                      Shop Routine
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              );

              return (
                <div
                  key={routine.id}
                  className="relative lg:grid lg:grid-cols-[1fr_56px_1fr] items-start"
                >
                  {/* Mobile View (< lg) */}
                  <div className="lg:hidden relative">
                    <span className="absolute -left-[24px] top-6 w-5 h-5 rounded-full bg-porcelain border-2 border-[#E2AE3C] shadow-[0_0_14px_rgba(226,174,60,0.65)] flex items-center justify-center z-10">
                      <span className="w-2 h-2 rounded-full bg-[#E2AE3C]" />
                    </span>
                    {cardContent}
                  </div>

                  {/* Desktop Left Column (2 & 4) */}
                  <div className="hidden lg:flex lg:col-start-1 justify-end">
                    {!isRight ? cardContent : null}
                  </div>

                  {/* Desktop Center Glowing Node */}
                  <div className="hidden lg:flex lg:col-start-2 justify-center pt-6 relative z-10">
                    <span className="w-5 h-5 rounded-full bg-porcelain border-2 border-[#E2AE3C] shadow-[0_0_16px_rgba(226,174,60,0.75)] flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-[#E2AE3C]" />
                    </span>
                  </div>

                  {/* Desktop Right Column (1 & 3) */}
                  <div className="hidden lg:flex lg:col-start-3 justify-start">
                    {isRight ? cardContent : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
