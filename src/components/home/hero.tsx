"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useProductAdminStore, useSiteContentStore } from "@/lib/store";

export function HeroSection() {
  const heroOverride = useProductAdminStore((s) => s.heroImage);
  const siteContent = useSiteContentStore((s) => s.siteContent);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const heroSrc = (mounted && heroOverride) || "/images/hero-hair.jpg";
  const isVideo =
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(heroSrc) ||
    heroSrc.includes("/video/upload/") ||
    heroSrc.startsWith("data:video");
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 90, damping: 24, mass: 0.6 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 (left) to +0.5 (right)
    const normY = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 (top) to +0.5 (bottom)

    // Opposite direction: cursor left -> image right (+), cursor right -> image left (-)
    rawX.set(-normX * 70);
    rawY.set(-normY * 26);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#1E130F] flex flex-col justify-end"
    >
      {/* Full-bleed Cursor-Parallax Hero Media (Video or Image) */}
      <motion.div
        style={{ x, y }}
        className="absolute -inset-12 will-change-transform pointer-events-none"
      >
        {isVideo ? (
          <video
            key={heroSrc}
            src={heroSrc}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover scale-[1.03]"
          />
        ) : (
          <Image
            src={heroSrc}
            alt="Turtle Skincare — Skin, Considered."
            fill
            priority
            unoptimized={heroSrc.startsWith("data:") || heroSrc.startsWith("http")}
            sizes="100vw"
            className="object-cover object-[72%_20%] lg:object-center scale-[1.03]"
          />
        )}
      </motion.div>

      {/* Subtle Top & Bottom Editorial Scrims for Header/Text Legibility */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/40 via-black/15 to-transparent pointer-events-none z-10" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#160E0B]/80 via-[#160E0B]/30 to-transparent pointer-events-none z-10" />

      {/* Bottom D'YOU-Style Editorial Content */}
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 pb-10 sm:pb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg"
        >
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/80 mb-3">
            {mounted ? siteContent.heroEyebrow : "SKIN, CONSIDERED."}
          </p>
          <h1 className="font-serif font-light text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.05] tracking-[-0.02em] mb-4">
            {mounted ? siteContent.heroTitleLine1 : "Your Skin. Your Rules."}
            <br />
            {mounted ? siteContent.heroTitleLine2 : "Your Turtle."}
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed mb-6 max-w-md">
            {mounted
              ? siteContent.heroSubtitle
              : "Thoughtful, science-backed daily formulations crafted for radiant, resilient Indian skin."}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-white text-[#140B08] text-xs sm:text-sm uppercase tracking-[0.12em] font-medium px-7 py-3.5 rounded-full hover:bg-[#F5EFE6] transition-all"
            >
              {mounted ? siteContent.heroCta : "Shop Collection"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/routines"
              className="inline-flex items-center gap-2 text-xs sm:text-sm uppercase tracking-[0.14em] text-white/90 hover:text-white transition-colors px-2 py-2"
            >
              Build Routine
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="hidden sm:flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-white/75"
        >
          <span>SCROLL TO EXPLORE</span>
          <span className="w-12 h-px bg-white/40" />
        </motion.div>
      </div>
    </section>
  );
}
