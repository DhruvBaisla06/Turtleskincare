"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Pause, ArrowRight } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/motion";

export function SkinInMotionSection() {
  const [playing, setPlaying] = useState(true);

  return (
    <section className="relative min-h-[78vh] flex items-center overflow-hidden bg-brown">
      {/* Full-Bleed Editorial Portrait */}
      <Image
        src="/images/skin-motion.jpg"
        alt="Skin in motion — Turtle editorial campaign"
        fill
        className={`object-cover transition-transform duration-[4000ms] ease-out ${
          playing ? "scale-105" : "scale-100"
        }`}
      />

      {/* Warm Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian/75 via-obsidian/35 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-24 w-full grid md:grid-cols-2 items-center gap-12 z-10">
        {/* Left Overlay Copy */}
        <AnimateOnScroll>
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-ivory/75 mb-5">
            <span className="text-ivory font-medium">07 / 08</span>
            <span className="w-10 h-px bg-ivory/35" />
            <span>A RITUAL, NOT A ROUTINE.</span>
          </div>

          <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl lg:text-6xl text-ivory leading-[0.95] tracking-tight mb-5">
            SKIN IN
            <br />
            MOTION.
          </h2>

          <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-sm mb-8">
            Real texture, real luminosity. Watch how lightweight botanical
            hydration melts seamlessly into Indian skin tones.
          </p>

          <Link
            href="/routines"
            className="btn-pill bg-ivory text-brown px-7 py-3.5"
          >
            Explore Routines
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </AnimateOnScroll>

        {/* Center/Right Frosted Glass Play/Pause Control */}
        <div className="flex justify-center md:justify-end">
          <button
            onClick={() => setPlaying(!playing)}
            className="glass-circle w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1.5 text-ivory hover:scale-105 transition-transform cursor-pointer"
            aria-label={playing ? "Pause campaign motion" : "Play campaign motion"}
          >
            {playing ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
            <span className="text-[9px] uppercase tracking-[0.2em]">
              {playing ? "PAUSE" : "PLAY"}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
