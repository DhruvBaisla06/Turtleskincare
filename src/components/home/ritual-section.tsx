"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Droplets, Sun } from "lucide-react";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem, fadeLeft } from "@/components/ui/motion";

const pillars = [
  {
    num: "01",
    title: "BRIGHTEN",
    description: "24K Gold & Vitamin C complexes that awaken dull skin with a soft-lit radiance.",
    icon: Sparkles,
  },
  {
    num: "02",
    title: "FIRM",
    description: "Resveratrol and peptides that visibly smooth texture and support bounce.",
    icon: Sun,
  },
  {
    num: "03",
    title: "HYDRATE",
    description: "Multi-weight hyaluronic acid & cucumber mist for 24-hour dewy comfort.",
    icon: Droplets,
  },
];

export function RitualSection() {
  return (
    <section className="py-24 sm:py-32 studio-canvas-soft border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: 02 / 08 + Stacked Editorial Headline */}
          <AnimateOnScroll variants={fadeLeft} className="lg:col-span-4">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted mb-6">
              <span className="text-brown font-medium">02 / 08</span>
              <span className="w-10 h-px bg-brown/20" />
              <span>THE PHILOSOPHY</span>
            </div>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl lg:text-6xl text-brown leading-[0.95] tracking-tight mb-6">
              THE RITUAL
              <br />
              BEGINS.
            </h2>
            <p className="text-sm text-brown-light leading-relaxed mb-8 max-w-xs">
              Thoughtfully layered formulations designed to turn your everyday
              routine into a quiet moment of renewal.
            </p>
            <Link
              href="/routines"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
            >
              Discover the formula
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </AnimateOnScroll>

          {/* Center: Floating Studio Jar */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 animate-float">
              <Image
                src="/images/hero-jar.jpg"
                alt="Turtle Ritual Formula"
                fill
                className="object-contain drop-shadow-[0_28px_40px_rgba(45,32,27,0.18)] mix-blend-multiply rounded-3xl"
              />
            </div>
          </div>

          {/* Right: 01 BRIGHTEN / 02 FIRM / 03 HYDRATE */}
          <StaggerOnScroll className="lg:col-span-4 space-y-6">
            {pillars.map(({ num, title, description, icon: Icon }) => (
              <StaggerItem key={num}>
                <div className="pb-6 border-b border-brown/12 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-baseline gap-3">
                      <span className="text-[10px] uppercase tracking-[0.22em] text-copper-deep font-medium">
                        {num}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl uppercase tracking-[0.06em] text-brown">
                        {title}
                      </h3>
                    </div>
                    <div className="w-9 h-9 rounded-full border border-brown/15 bg-ivory/60 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-copper-deep stroke-[1.5]" />
                    </div>
                  </div>
                  <p className="text-xs text-brown-light leading-relaxed pl-7">
                    {description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerOnScroll>
        </div>
      </div>
    </section>
  );
}
