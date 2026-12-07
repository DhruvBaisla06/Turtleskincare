"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ROUTINES, PRODUCTS } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
  fadeLeft,
  fadeRight,
} from "@/components/ui/motion";

const routineVisuals = [
  "/images/skin-motion.jpg",
  "/images/hero-jar.jpg",
  "/images/macro-skin.jpg",
  "/images/hand-jar.jpg",
  "/images/hero-hair.jpg",
];

export default function RoutinesPage() {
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
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-brown/10">
            <Image
              src="/images/hand-jar.jpg"
              alt="Turtle Skincare Routines"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#E8CFC3] mb-3">
                CURATED RITUALS · 04 SETS
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                Simple habits. Effortless{" "}
                <em className="italic text-[#E8CFC3]">glow.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Numbered Editorial Routine Center Timeline */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div ref={timelineRef} className="relative pl-10 lg:pl-0">
          {/* Static center/left background rail */}
          <div className="absolute left-4 lg:left-1/2 lg:-translate-x-1/2 top-3 bottom-3 w-[3px] bg-brown/15 rounded-full" />
          {/* Animated glowing scroll progress rail */}
          <motion.div
            style={{ scaleY }}
            className="origin-top absolute left-4 lg:left-1/2 lg:-translate-x-1/2 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b from-[#D99E1E] via-[#E5AF28] to-[#6B1D34] shadow-[0_0_18px_rgba(217,158,30,0.85)] will-change-transform"
          />

          <div className="space-y-10 lg:space-y-12">
            {ROUTINES.map((routine, i) => {
              const totalPrice = routine.steps.reduce((acc, step) => {
                const product = PRODUCTS.find((p) => p.id === step.productId);
                return acc + (product?.variants[0].sellingPrice ?? 0);
              }, 0);

              // 1st (i=0) & 3rd (i=2) on RIGHT; 2nd (i=1) & 4th (i=3) on LEFT
              const isRight = i % 2 === 0;

              const card = (
                <motion.div
                  initial={{ opacity: 0, x: isRight ? 28 : -28, y: 16 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full lg:max-w-[460px] bg-ivory/90 rounded-3xl overflow-hidden border border-brown/12 shadow-[0_14px_38px_rgba(45,31,24,0.07)] hover:border-[#E2AE3C]/70 transition-colors"
                >
                  {/* Compact Routine Visual */}
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden group">
                    <Image
                      src={routineVisuals[i % routineVisuals.length]}
                      alt={routine.name}
                      fill
                      sizes="(max-width: 1024px) 92vw, 460px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D1F18]/80 via-[#2D1F18]/20 to-transparent" />
                    <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-porcelain/90 text-brown text-[10px] font-mono uppercase tracking-[0.16em] font-semibold">
                        0{i + 1} · {routine.skinTypes[0]}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-brown/85 text-ivory text-[11px] font-mono">
                        {routine.steps.length} Steps
                      </span>
                    </div>
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-[#FBF6EC]">
                      <h2 className="font-serif text-2xl sm:text-3xl font-normal leading-tight">
                        {routine.name}
                      </h2>
                      <span className="text-sm font-mono font-semibold text-[#F5C542] shrink-0 ml-2">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Compact Steps & CTA */}
                  <div className="p-5 space-y-4">
                    <p className="text-xs sm:text-sm text-brown-light leading-relaxed line-clamp-2">
                      {routine.description}
                    </p>

                    <div className="space-y-2 py-3 border-y border-brown/10">
                      {routine.steps.map((step) => {
                        const product = PRODUCTS.find(
                          (p) => p.id === step.productId
                        );
                        return (
                          <div
                            key={step.order}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-6 h-6 rounded-full bg-alabaster border border-brown/12 text-[10px] font-mono font-semibold text-brown flex items-center justify-center shrink-0">
                                0{step.order}
                              </span>
                              <div className="min-w-0">
                                <span className="font-medium text-brown">
                                  {step.title}:
                                </span>{" "}
                                <span className="text-brown-light truncate">
                                  {product?.name}
                                </span>
                              </div>
                            </div>
                            <span className="font-mono text-[11px] text-copper-deep shrink-0">
                              {formatPrice(
                                product?.variants[0].sellingPrice ?? 0
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <Link
                      href={`/routines/${routine.slug}`}
                      className="btn-pill bg-brown text-ivory w-full py-2.5 text-xs uppercase tracking-[0.14em] hover:bg-copper-deep"
                    >
                      Explore &amp; Buy Routine
                      <ArrowRight className="w-3.5 h-3.5" />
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
                    <span className="absolute -left-[24px] top-6 w-5 h-5 rounded-full bg-porcelain border-2 border-[#E2AE3C] shadow-[0_0_14px_rgba(226,174,60,0.7)] flex items-center justify-center z-10">
                      <span className="w-2 h-2 rounded-full bg-[#E2AE3C]" />
                    </span>
                    {card}
                  </div>

                  {/* Desktop Left Column (2 & 4) */}
                  <div className="hidden lg:flex lg:col-start-1 justify-end">
                    {!isRight ? card : null}
                  </div>

                  {/* Desktop Center Glowing Node */}
                  <div className="hidden lg:flex lg:col-start-2 justify-center pt-7 relative z-10">
                    <span className="w-5 h-5 rounded-full bg-porcelain border-2 border-[#E2AE3C] shadow-[0_0_16px_rgba(226,174,60,0.8)] flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-[#E2AE3C]" />
                    </span>
                  </div>

                  {/* Desktop Right Column (1 & 3) */}
                  <div className="hidden lg:flex lg:col-start-3 justify-start">
                    {isRight ? card : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
