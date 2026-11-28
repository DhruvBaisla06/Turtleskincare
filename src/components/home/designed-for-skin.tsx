"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";

export function DesignedForSkinSection() {
  return (
    <section className="py-24 sm:py-32 bg-porcelain border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Rose-Copper Heading */}
          <AnimateOnScroll variants={fadeLeft}>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-muted mb-5">
              <span className="text-brown font-medium">06 / 08</span>
              <span className="w-10 h-px bg-brown/20" />
              <span>OUR STORY</span>
            </div>

            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl lg:text-6xl text-copper-deep leading-[0.95] tracking-tight mb-6">
              DESIGNED FOR
              <br />
              YOUR SKIN.
            </h2>

            <p className="text-sm sm:text-base text-brown-light leading-relaxed max-w-md mb-4">
              Founded by <strong className="text-brown font-medium">Zannat</strong>{" "}
              after returning to India from Australia, Turtle bridges the gap between
              luxury skincare confidence and everyday affordability.
            </p>
            <p className="text-sm text-brown-light leading-relaxed max-w-md mb-8">
              Velvety textures, gentle barrier-first science, and effortless daily
              rituals made for young India.
            </p>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
            >
              Discover Benefits
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </AnimateOnScroll>

          {/* Right: Hand Cradling Jar */}
          <AnimateOnScroll variants={fadeRight}>
            <div className="relative aspect-[4/5] max-w-md mx-auto rounded-[2rem] overflow-hidden border border-brown/10 shadow-[0_24px_60px_rgba(45,32,27,0.12)]">
              <Image
                src="/images/hand-jar.jpg"
                alt="Hand cradling Turtle skincare jar"
                fill
                className="object-cover"
              />
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
