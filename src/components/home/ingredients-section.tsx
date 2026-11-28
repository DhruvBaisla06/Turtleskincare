"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";

export function IngredientsSection() {
  return (
    <section className="py-24 sm:py-32 studio-canvas overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-14 items-center">
          {/* Left: Copy */}
          <AnimateOnScroll variants={fadeLeft}>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted mb-5">
              <span className="text-brown font-medium">03 / 08</span>
              <span className="w-10 h-px bg-brown/20" />
              <span className="text-copper-deep">POTENT INGREDIENTS</span>
            </div>

            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl lg:text-6xl text-brown leading-[0.95] tracking-tight mb-6">
              WHAT&apos;S INSIDE
              <br />
              MATTERS.
            </h2>

            <p className="text-sm sm:text-base text-brown-light leading-relaxed max-w-md mb-8">
              Every Turtle formula is built around proven actives — Niacinamide,
              Hyaluronic Acid, 24K Gold peptides, and botanical extracts — at
              honest concentrations without unnecessary fillers.
            </p>

            <div className="flex flex-wrap gap-2.5 mb-8">
              {["Niacinamide", "Hyaluronic Acid", "Resveratrol", "Aloe & Cucumber"].map(
                (ing) => (
                  <span
                    key={ing}
                    className="text-[10px] uppercase tracking-[0.18em] text-brown px-4 py-2 rounded-full border border-brown/15 bg-ivory/50"
                  >
                    {ing}
                  </span>
                )
              )}
            </div>

            <Link
              href="/journal/power-of-ingredients"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
            >
              Explore Ingredients
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </AnimateOnScroll>

          {/* Right: Open Jar Visual */}
          <AnimateOnScroll variants={fadeRight} className="flex justify-center">
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 animate-float-slow">
              <Image
                src="/images/hero-jar.jpg"
                alt="Potent Skincare Ingredients"
                fill
                className="object-contain drop-shadow-[0_32px_48px_rgba(45,32,27,0.2)] mix-blend-multiply rounded-3xl"
              />
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
