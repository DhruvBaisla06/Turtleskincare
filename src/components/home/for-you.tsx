"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/motion";

export function ForYouSection() {
  return (
    <section className="relative min-h-[65vh] flex items-center overflow-hidden bg-copper-deep">
      <Image
        src="/images/macro-skin.jpg"
        alt="Hydrated luminous skin texture"
        fill
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian/55 via-obsidian/20 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-24 w-full z-10">
        <AnimateOnScroll className="max-w-lg">
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-ivory/80 mb-5">
            <span className="text-ivory font-medium">08 / 08</span>
            <span className="w-10 h-px bg-ivory/40" />
            <span>RADIANT SKIN</span>
          </div>
          <h2 className="font-serif font-light uppercase text-6xl sm:text-7xl lg:text-8xl text-ivory leading-[0.9] tracking-tight mb-6">
            FOR YOU
          </h2>
          <p className="text-sm sm:text-base text-ivory/85 leading-relaxed mb-8 max-w-sm">
            Designed to celebrate your natural texture — never hide it.
          </p>
          <Link
            href="/shop"
            className="btn-pill bg-ivory text-brown px-7 py-3.5"
          >
            Shop the Collection
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
