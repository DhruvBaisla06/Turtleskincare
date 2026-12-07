"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useInView } from "framer-motion";
import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";

function AnimatedStat({
  target,
  suffix = "",
  decimals = 0,
}: {
  target: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let rafId: number;
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target]);

  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();

  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
}

export function BrandStorySection() {
  return (
    <section className="py-24 sm:py-32 bg-[#E8CFC3] border-b border-brown/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image side */}
          <AnimateOnScroll variants={fadeLeft}>
            <div className="relative">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-brown/10 shadow-[0_24px_54px_rgba(58,46,39,0.1)]">
                <Image
                  src="/images/hand-jar.jpg"
                  alt="Meet Turtle Skincare"
                  fill
                  className="object-cover"
                />
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 sm:bottom-8 sm:-right-6 bg-[#F8F1E7] border border-brown/12 rounded-2xl shadow-lg p-4 sm:p-5 max-w-[200px]">
                <p className="font-serif text-lg font-medium text-brown mb-1">
                  Est. 2026
                </p>
                <p className="text-xs text-brown-light">
                  Made in India, for Indian skin.
                </p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Text side */}
          <AnimateOnScroll variants={fadeRight}>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-3">
              OUR STORY
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light text-brown mb-6 leading-[1.05] tracking-[-0.02em]">
              Meet Turtle — skincare that{" "}
              <em className="italic text-copper-deep">gets you.</em>
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-brown-light leading-relaxed">
              <p>
                Turtle began with a simple belief:{" "}
                <strong className="text-brown font-medium">
                  skincare should be accessible
                </strong>{" "}
                without making people compromise their everyday budgets.
              </p>
              <p>
                After studying in Australia, our founder{" "}
                <strong className="text-brown font-medium">Zannat</strong> returned to India
                and noticed a gap in the skincare market. Premium skincare often
                came at expensive prices, while affordable alternatives didn&apos;t
                always inspire the same confidence.
              </p>
              <p>
                She envisioned a brand that could make skincare more approachable
                for India&apos;s younger generation — with{" "}
                <strong className="text-brown font-medium">accessible pricing</strong>,{" "}
                <strong className="text-brown font-medium">thoughtful formulations</strong>,
                and a{" "}
                <strong className="text-brown font-medium">refreshing approach</strong> to
                everyday beauty.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-brown/10 flex flex-wrap items-center justify-between gap-6">
              <div className="flex gap-8">
                {[
                  { target: 10, suffix: "+", decimals: 0, label: "Products" },
                  { target: 2, suffix: "K+", decimals: 0, label: "Happy Turtles" },
                  { target: 4.8, suffix: "", decimals: 1, label: "Avg Rating" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="font-serif text-2xl sm:text-3xl text-brown tabular-nums">
                      <AnimatedStat
                        target={stat.target}
                        suffix={stat.suffix}
                        decimals={stat.decimals}
                      />
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
              >
                Read Full Story
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
