"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function HeroSection() {
  return (
    <section className="relative min-h-[92vh] studio-canvas flex flex-col justify-between overflow-hidden px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
      {/* Top Micro-Labels */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-brown-light z-20">
        <div className="flex items-center gap-3">
          <span>RADIANT RENEWAL COLLECTION</span>
          <span className="hidden sm:inline-block w-12 h-px bg-brown/20" />
        </div>
        <span>50 ML / 1.7 FL. OZ.</span>
      </div>

      {/* Center Stage: Giant Edge-to-Edge Wordmark + Floating Hero Jar */}
      <div className="relative flex-1 flex items-center justify-center my-4">
        {/* Giant Background Serif Wordmark */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif font-light uppercase text-brown select-none text-center leading-[0.88] tracking-[-0.02em] text-[18vw] sm:text-[16vw] lg:text-[14.5vw] whitespace-nowrap z-0"
        >
          TURTLE<sup className="text-[4vw] align-super font-normal">™</sup>
        </motion.h1>

        {/* Floating Foreground 3D Hero Jar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
        >
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[400px] lg:h-[400px] animate-float-slow">
            <Image
              src="/images/hero-jar.jpg"
              alt="Turtle Radiant Skincare Jar"
              fill
              priority
              className="object-contain drop-shadow-[0_32px_48px_rgba(45,32,27,0.22)] rounded-3xl mix-blend-multiply"
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Row: Editorial Tagline + CTA + Section Counter */}
      <div className="max-w-7xl mx-auto w-full grid sm:grid-cols-2 items-end gap-8 z-20">
        {/* Left: Tagline + Blurb + Pill CTA + Chip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="max-w-sm"
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-copper-deep font-medium mb-2.5">
            SKIN, CONSIDERED.
          </p>
          <p className="text-sm text-brown-light leading-relaxed mb-6">
            Your skin. Your rules. Your Turtle. Thoughtful, accessible daily
            formulations crafted for young Indian skin.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="btn-pill bg-brown text-ivory px-7 py-3.5"
            >
              Discover Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/routines"
              className="inline-flex items-center gap-2.5 bg-ivory/65 backdrop-blur-sm border border-brown/12 rounded-full pl-2 pr-4 py-1.5 hover:bg-ivory transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-copper/20 flex items-center justify-center text-xs">
                ✨
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-brown font-medium">
                BUILD ROUTINE
              </span>
            </Link>
          </div>
        </motion.div>

        {/* Right: 01 / 08 Counter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="flex items-center sm:justify-end gap-4 text-[10px] uppercase tracking-[0.22em] text-brown-light"
        >
          <span className="font-medium text-brown">01 / 08</span>
          <span className="w-16 h-px bg-brown/25" />
          <span>SCROLL TO EXPLORE</span>
        </motion.div>
      </div>
    </section>
  );
}
