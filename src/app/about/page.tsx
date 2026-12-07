"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
  fadeLeft,
  fadeRight,
  scaleUp,
} from "@/components/ui/motion";

// ─── Section Index Bar (01 ... MANIFESTO) ────────────────────────────────────
function IndexBar({ num, label }: { num: string; label: string }) {
  return (
    <AnimateOnScroll className="border-t border-brown/12 mx-4 sm:mx-8 lg:mx-12">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-3.5 flex items-center justify-between text-xs font-mono tracking-[-0.01em] text-muted uppercase">
        <span className="text-brown font-medium">{num}</span>
        <span>{label}</span>
      </div>
    </AnimateOnScroll>
  );
}

// ─── Data ────────────────────────────────────────────────────────────────────
const MANIFESTO_SPREADS = [
  {
    title: "Let’s skip the pitch.",
    p1: "Skincare doesn’t need a 12-step ritual or a ₹3,000 price tag to actually work. When Zannat returned to India after studying in Australia, she saw two extremes: clinical-priced luxury or affordable bottles that didn’t inspire confidence.",
    p2: "Turtle was built to sit right in the middle — honest formulations, thoughtful textures, and everyday pricing designed for young India.",
    image: "/images/hand-jar.jpg",
    alt: "Hand holding Turtle skincare jar",
  },
  {
    title: "We don’t launch products. We build habits.",
    p1: "Most people quit skincare because it feels confusing. Which serum goes first? Do I need a toner? Can oily skin skip moisturiser?",
    p2: "Every Turtle product is created to slot effortlessly into a 3- or 4-step routine you can actually stick to — morning and night.",
    image: "/images/skin-motion.jpg",
    alt: "Young Indian woman with glowing skin holding Turtle serum",
  },
  {
    title: "“Accessible” is earned, not compromised.",
    p1: "Affordable should never mean watery fillers or harsh fragrance. We pair barrier-friendly actives like Niacinamide, Hyaluronic Acid, and Botanicals at concentrations that respect your skin.",
    p2: "Slow, steady, and consistent — that’s the Turtle way.",
    image: "/images/macro-skin.jpg",
    alt: "Hydrated luminous skin texture",
  },
] as const;

const OBSESSIVE_CARDS = [
  {
    tag: "THE RESEARCH",
    image: "/images/macro-skin.jpg",
    rot: -4,
    speed: -28,
    tagTop: true,
  },
  {
    tag: "THE PACKAGING",
    image: "/images/hero-jar.jpg",
    rot: 3,
    speed: 24,
    tagTop: false,
  },
  {
    tag: "THE ROUTINES",
    image: "/images/hand-jar.jpg",
    rot: -2.5,
    speed: -22,
    tagTop: true,
  },
  {
    tag: "THE OG FORMULA",
    image: "/images/skin-motion.jpg",
    rot: 4,
    speed: 30,
    tagTop: false,
  },
] as const;

const JOURNEY_MILESTONES = [
  {
    year: "2023",
    title: "The Spark",
    p1: "Studying in Australia, Zannat noticed how effortless, transparent, and ingredient-literate everyday skincare felt for students and young adults.",
    p2: "Back home in India, that middle ground was missing — quality skincare felt gatekept behind luxury markups.",
    image: "/images/skin-motion.jpg",
  },
  {
    year: "2024",
    title: "The Formulation Lab",
    p1: "Months of testing textures made specifically for Indian humidity, sun exposure, and melanin-rich skin tones.",
    p2: "Zero white-cast sunscreens, non-sticky serums, and pH-balanced cleansers became our non-negotiables.",
    image: "/images/macro-skin.jpg",
  },
  {
    year: "2025",
    title: "Routines First",
    p1: "Instead of overwhelming beginners with 40 single-ingredient bottles, we mapped out 4 clear routines: Morning Glow, Night Repair, Hydration Boost, and Full Daily.",
    p2: "Simple steps, clear order, honest pricing.",
    image: "/images/hand-jar.jpg",
  },
  {
    year: "2026",
    title: "The Next Phase of Turtle",
    p1: "Today, thousands of young Indians trust Turtle for their daily ritual — from ₹199 sheet masks to 24K Gold Serum.",
    p2: "We’ve done a lot, and we’re just getting started. 🐢",
    image: "/images/hero-jar.jpg",
  },
] as const;

const PILLARS = [
  {
    num: "01",
    italicWord: "Trust",
    rest: "over trends",
    bg: "#F4EAD8",
    image: "/images/hand-jar.jpg",
  },
  {
    num: "02",
    italicWord: "The Formula",
    rest: "is the brand",
    bg: "#EADAC3",
    image: "/images/hero-jar.jpg",
  },
  {
    num: "03",
    italicWord: "Consistency",
    rest: "beats complexity",
    bg: "#EFE2CE",
    image: "/images/macro-skin.jpg",
  },
  {
    num: "04",
    italicWord: "Education",
    rest: "over fear",
    bg: "#F8EFE0",
    image: "/images/skin-motion.jpg",
  },
] as const;

const TEAM_CARDS = [
  { image: "/images/skin-motion.jpg", rot: -4, speed: -24, label: "Founder Story" },
  { image: "/images/hand-jar.jpg", rot: 2.5, speed: 22, label: "Lab Testing" },
  { image: "/images/hero-jar.jpg", rot: -3, speed: -20, label: "Texture Check" },
  { image: "/images/macro-skin.jpg", rot: 3.5, speed: 26, label: "Community" },
] as const;

// ─── Scroll-Linked Floating Card ─────────────────────────────────────────────
function ScrollCard({
  children,
  rot,
  speed,
  className,
  progress,
}: {
  children: React.ReactNode;
  rot: number;
  speed: number;
  className?: string;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const y = useTransform(progress, [0, 1], [speed * -1.4, speed * 1.4]);
  const r = useTransform(progress, [0, 1], [rot - 2.5, rot + 2.5]);

  return (
    <motion.div style={{ y, rotate: r }} className={className}>
      {children}
    </motion.div>
  );
}

export default function AboutPage() {
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [yearIdx, setYearIdx] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const obsessiveRef = useRef<HTMLElement>(null);
  const journeyPinRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLElement>(null);

  // Hero scroll parallax
  const { scrollYProgress: heroProg } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(heroProg, [0, 1], [0, 60]);
  const heroOpacity = useTransform(heroProg, [0, 0.85], [1, 0.2]);

  // Section 02 fanned cards scroll progress
  const { scrollYProgress: obsProg } = useScroll({
    target: obsessiveRef,
    offset: ["start end", "end start"],
  });

  // Section 04 sticky scroll-driven timeline
  const { scrollYProgress: journeyProg } = useScroll({
    target: journeyPinRef,
    offset: ["start start", "end end"],
  });
  const stackRotate = useTransform(journeyProg, [0, 1], [-4, 5]);

  useMotionValueEvent(journeyProg, "change", (latest) => {
    const idx = Math.min(
      JOURNEY_MILESTONES.length - 1,
      Math.max(0, Math.floor(latest * JOURNEY_MILESTONES.length * 0.999))
    );
    setYearIdx((prev) => (prev !== idx ? idx : prev));
  });

  // Section 06 team cards scroll progress
  const { scrollYProgress: teamProg } = useScroll({
    target: teamRef,
    offset: ["start end", "end start"],
  });

  const spread = MANIFESTO_SPREADS[spreadIdx];
  const milestone = JOURNEY_MILESTONES[yearIdx];

  const prevSpread = () =>
    setSpreadIdx((i) => (i - 1 + MANIFESTO_SPREADS.length) % MANIFESTO_SPREADS.length);
  const nextSpread = () =>
    setSpreadIdx((i) => (i + 1) % MANIFESTO_SPREADS.length);

  const jumpToYear = (i: number) => {
    setYearIdx(i);
    if (typeof window === "undefined" || window.innerWidth < 1024 || !journeyPinRef.current) return;
    const rect = journeyPinRef.current.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const targetTop =
      window.scrollY + rect.top + (i / JOURNEY_MILESTONES.length) * scrollable + 20;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* ─── HERO STATEMENT ────────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-12 pb-14 sm:pt-16 sm:pb-20"
      >
        <motion.div style={{ y: heroY, opacity: heroOpacity }}>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-[11px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-4"
          >
            ABOUT TURTLE™
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif font-normal text-5xl sm:text-7xl lg:text-[7.2rem] leading-[1.02] tracking-[-0.035em] text-brown"
          >
            We <em className="italic text-copper-deep">don’t</em> pitch.
            <br />
            We <em className="italic text-copper-deep">build.</em>
          </motion.h1>
        </motion.div>
      </section>

      {/* ─── 01 MANIFESTO: OPEN-BOOK SPREAD ────────────────────────────────── */}
      <section className="pb-16">
        <IndexBar num="01" label="MANIFESTO" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-4">
          <AnimateOnScroll variants={scaleUp}>
            <div className="grid lg:grid-cols-2 rounded-3xl overflow-hidden border border-brown/10 shadow-[0_20px_60px_rgba(45,32,27,0.08)] bg-alabaster min-h-[520px] lg:min-h-[640px]">
              {/* Left Page: Image */}
              <div className="relative min-h-[340px] lg:min-h-full bg-sand overflow-hidden">
                <Image
                  src={spread.image}
                  alt={spread.alt}
                  fill
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              {/* Right Page: Editorial Paper */}
              <div className="flex flex-col justify-center px-8 py-12 sm:px-14 lg:px-20 bg-porcelain">
                <motion.div
                  key={spreadIdx}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-md space-y-4"
                >
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep block">
                    SPREAD 0{spreadIdx + 1} / 0{MANIFESTO_SPREADS.length}
                  </span>
                  <h2 className="font-serif font-normal text-3xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown">
                    {spread.title}
                  </h2>
                  <p className="text-base sm:text-[17px] leading-[1.58] tracking-[-0.015em] text-brown-light pt-2">
                    {spread.p1}
                  </p>
                  <p className="text-base sm:text-[17px] leading-[1.58] tracking-[-0.015em] text-brown-light">
                    {spread.p2}
                  </p>
                </motion.div>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Book Navigation Bar */}
          <div className="flex items-center justify-between pt-6 px-2">
            <button
              type="button"
              onClick={prevSpread}
              aria-label="Previous manifesto spread"
              className="w-14 h-14 rounded-full border border-brown/25 flex items-center justify-center text-brown hover:bg-brown hover:text-ivory transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex gap-2">
              {MANIFESTO_SPREADS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSpreadIdx(i)}
                  aria-label={`Spread ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === spreadIdx ? "w-8 bg-brown" : "w-2 bg-brown/20"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={nextSpread}
              aria-label="Next manifesto spread"
              className="w-14 h-14 rounded-full border border-brown/25 flex items-center justify-center text-brown hover:bg-brown hover:text-ivory transition-colors cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* ─── 02 MANIFESTO: PROUDLY OBSESSIVE (SCROLL-LINKED FANNED CARDS) ──── */}
      <section ref={obsessiveRef} className="pb-20">
        <IndexBar num="02" label="MANIFESTO" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-10">
          <AnimateOnScroll>
            <h2 className="font-serif font-normal text-5xl sm:text-7xl lg:text-[6.8rem] leading-[1.02] tracking-[-0.035em] text-brown mb-12">
              We’re proudly <em className="italic text-copper-deep">obsessive.</em>
            </h2>
          </AnimateOnScroll>

          {/* 4 Overlapping Tilted Cards with Scroll Parallax */}
          <div className="flex flex-wrap lg:flex-nowrap justify-center items-center gap-4 lg:gap-0 py-8">
            {OBSESSIVE_CARDS.map((card, i) => (
              <ScrollCard
                key={card.tag}
                rot={card.rot}
                speed={card.speed}
                progress={obsProg}
                className={`relative w-[240px] sm:w-[270px] h-[300px] sm:h-[330px] rounded-3xl overflow-hidden border border-brown/10 shadow-[0_18px_40px_rgba(45,32,27,0.14)] transition-transform duration-300 hover:scale-105 hover:z-20 ${
                  i > 0 ? "lg:-ml-5" : ""
                }`}
              >
                <Image
                  src={card.image}
                  alt={card.tag}
                  fill
                  className="object-cover"
                />
                <div
                  className={`absolute left-4 right-4 flex ${
                    card.tagTop ? "top-4" : "bottom-4"
                  }`}
                >
                  <span className="bg-ivory/95 backdrop-blur-sm text-brown text-xs sm:text-sm font-medium uppercase tracking-[0.06em] px-4 py-2.5 rounded-2xl shadow-sm">
                    {card.tag}
                  </span>
                </div>
              </ScrollCard>
            ))}
          </div>

          {/* Centered 2-Col Copy */}
          <AnimateOnScroll className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-8 sm:gap-14 pt-12 text-base sm:text-[17px] leading-[1.58] text-brown-light">
            <p>
              We obsess over texture, absorption, and Indian climate compatibility —
              so a ₹449 sunscreen feels just as weightless as one five times the
              price.
            </p>
            <p>
              From 24K Gold Serum drops to 7-pump travel-friendly moisturiser packs,
              every detail is built around how young people actually live and travel.
            </p>
          </AnimateOnScroll>
        </div>
      </section>

      {/* ─── 03 MANIFESTO: WE DON'T GATEKEEP SKINCARE ──────────────────────── */}
      <section className="pb-20">
        <IndexBar num="03" label="MANIFESTO" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-10">
          <AnimateOnScroll>
            <h2 className="font-serif font-normal text-5xl sm:text-7xl lg:text-[6.8rem] leading-[1.02] tracking-[-0.035em] text-brown mb-10">
              We don’t <em className="italic text-copper-deep">gatekeep</em> skincare.
            </h2>
          </AnimateOnScroll>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <AnimateOnScroll
              variants={fadeLeft}
              className="lg:col-span-7 relative min-h-[340px] sm:min-h-[460px] rounded-[1.7rem] overflow-hidden border border-brown/10"
            >
              <Image
                src="/images/macro-skin.jpg"
                alt="Turtle skin science"
                fill
                className="object-cover"
              />
            </AnimateOnScroll>

            <AnimateOnScroll
              variants={fadeRight}
              className="lg:col-span-5 rounded-[1.7rem] p-8 sm:p-10 flex flex-col justify-between text-ivory min-h-[340px] sm:min-h-[460px]"
            >
              <div
                className="h-full rounded-[1.7rem] p-8 sm:p-10 flex flex-col justify-between text-[#F5EFE6]"
                style={{
                  background:
                    "linear-gradient(165deg, #2A201B 0%, #191310 50%, #0D0A09 100%)",
                }}
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F0B44C]">
                  TRANSPARENT FORMULATIONS
                </span>
                <div className="space-y-4 text-base sm:text-[17px] leading-[1.58] text-[#D8CEC2] my-6">
                  <p>
                    Skincare science shouldn’t feel like an exclusive club. We list
                    every active clearly — Salicylic Acid for acne control, Resveratrol
                    in Red Wine Serum, and Hyaluronic Acid in our daily creams.
                  </p>
                  <p>
                    And through our Skin Journal, we teach you why each step matters —
                    with zero fear-mongering and zero unsupported medical claims.
                  </p>
                </div>
                <Link
                  href="/journal"
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#F5EFE6] font-medium hover:text-[#F0B44C] transition-colors self-start"
                >
                  Read Skin Journal <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </AnimateOnScroll>
          </div>
        </div>
      </section>

      {/* ─── 04 OUR JOURNEY: INTRO + STICKY SCROLL-DRIVEN TIMELINE ─────────── */}
      <section className="pb-20">
        <IndexBar num="04" label="OUR JOURNEY" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-8 space-y-10">
          {/* Intro Split Banner */}
          <AnimateOnScroll variants={scaleUp}>
            <div className="grid lg:grid-cols-12 rounded-3xl overflow-hidden bg-alabaster border border-brown/10 min-h-[420px]">
              <div className="lg:col-span-7 relative min-h-[280px]">
                <Image
                  src="/images/skin-motion.jpg"
                  alt="Turtle journey portrait"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center">
                <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown mb-4">
                  Scroll through our <em className="italic text-copper-deep">journey</em>
                </h2>
                <p className="text-lg text-brown-light">
                  We’ve done a lot — but we’re just getting started.
                </p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Smooth Interactive & Sticky Milestone Timeline */}
          <div ref={journeyPinRef} className="relative lg:min-h-[160vh]">
            <div className="lg:sticky lg:top-24 py-4 sm:py-8">
              <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                {/* Year Selector — Horizontal pills on mobile, Vertical dotted on desktop */}
                <div className="lg:col-span-2 lg:order-2 flex lg:flex-col items-center justify-center gap-2.5 sm:gap-4 lg:gap-6 relative">
                  <div className="hidden lg:block absolute top-4 bottom-4 w-px border-l border-dashed border-brown/25" />
                  {JOURNEY_MILESTONES.map((m, i) => {
                    const active = i === yearIdx;
                    return (
                      <button
                        key={m.year}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => jumpToYear(i)}
                        className={`relative z-10 px-4 py-2 rounded-full font-mono text-xs transition-all cursor-pointer ${
                          active
                            ? "bg-brown text-ivory scale-105 shadow-md"
                            : "bg-alabaster text-brown-light border border-brown/15 hover:border-brown"
                        }`}
                      >
                        {m.year}
                      </button>
                    );
                  })}
                </div>

                {/* Left: Active Milestone Copy */}
                <div className="lg:col-span-5 lg:order-1 space-y-4">
                  <div className="space-y-3 sm:space-y-4 transition-opacity duration-300">
                    <span className="font-mono text-sm sm:text-base text-copper-deep font-medium block">
                      {milestone.year}
                    </span>
                    <h3 className="font-serif font-normal text-3xl sm:text-5xl leading-[1.05] tracking-[-0.03em] text-brown">
                      {milestone.title}
                    </h3>
                    <p className="text-sm sm:text-[17px] leading-[1.58] text-brown-light">
                      {milestone.p1}
                    </p>
                    <p className="text-sm sm:text-[17px] leading-[1.58] text-brown-light">
                      {milestone.p2}
                    </p>
                  </div>
                </div>

                {/* Right: Stacked Photo Stage (Pre-rendered crossfade = zero scroll lag) */}
                <div className="lg:col-span-5 lg:order-3 flex justify-center">
                  <div className="relative w-full max-w-[360px] sm:max-w-[420px] aspect-square">
                    <motion.div
                      style={{ rotate: stackRotate }}
                      className="hidden lg:block absolute inset-0 rounded-[2rem] bg-sand border border-brown/10 will-change-transform"
                    />
                    <div className="absolute inset-0 rounded-[2rem] bg-copper/20 rotate-[3deg] border border-brown/10" />
                    <div className="relative w-full h-full rounded-[2rem] overflow-hidden border border-brown/15 shadow-xl bg-alabaster">
                      {JOURNEY_MILESTONES.map((m, i) => (
                        <Image
                          key={m.year}
                          src={m.image}
                          alt={m.title}
                          fill
                          sizes="(max-width: 768px) 90vw, 420px"
                          className={`object-cover transition-opacity duration-500 ${
                            i === yearIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 05 PILLARS: 4 STACKED TONAL CARDS ─────────────────────────────── */}
      <section className="pb-20">
        <IndexBar num="05" label="PILLARS" />
        <StaggerOnScroll className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 pt-12 space-y-8">
          {PILLARS.map((pillar) => (
            <StaggerItem key={pillar.num}>
              <div
                style={{ backgroundColor: pillar.bg }}
                className="rounded-[1.7rem] border border-brown/10 overflow-hidden grid md:grid-cols-12 items-center min-h-[240px] transition-transform duration-500 hover:-translate-y-1"
              >
                <div className="md:col-span-7 p-8 sm:p-12">
                  <span className="font-mono text-sm text-copper-deep block mb-3">
                    {pillar.num}
                  </span>
                  <h3 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-[-0.03em] text-brown">
                    <em className="italic">{pillar.italicWord}</em> {pillar.rest}
                  </h3>
                </div>
                <div className="md:col-span-5 relative h-56 md:h-full min-h-[220px]">
                  <Image
                    src={pillar.image}
                    alt={`${pillar.italicWord} ${pillar.rest}`}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </section>

      {/* ─── 06 TEAM: MISSION + ZANNAT QUOTE + SCROLL-FANNED CARDS ─────────── */}
      <section ref={teamRef} className="pb-20">
        <IndexBar num="06" label="TEAM" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-12">
          <AnimateOnScroll className="grid lg:grid-cols-12 gap-10 mb-14">
            <div className="lg:col-span-4">
              <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown">
                Not just a brand.
                <br />
                <em className="italic text-copper-deep">A mission.</em>
              </h2>
            </div>
            <div className="lg:col-span-4 text-base sm:text-[17px] leading-[1.58] text-brown-light">
              <p>
                Turtle is built by people who care deeply about honest beauty —
                formulators, storytellers, and skincare beginners who remember what
                it felt like to be overwhelmed by choices.
              </p>
            </div>
            <div className="lg:col-span-4 space-y-4">
              <p className="text-base sm:text-[17px] leading-[1.58] text-brown-light">
                Every bottle is tested, questioned, and refined until we’d proudly
                hand it to our closest friends.
              </p>
              <blockquote className="font-serif italic text-xl text-brown border-l-2 border-copper pl-4">
                “Skincare should feel empowering and accessible — never out of
                reach.” — Zannat
              </blockquote>
            </div>
          </AnimateOnScroll>

          {/* 4 Framed Fanned Cards with Scroll Parallax */}
          <div className="flex flex-wrap lg:flex-nowrap justify-center items-center gap-4 lg:gap-0 py-8">
            {TEAM_CARDS.map((card, i) => (
              <ScrollCard
                key={card.label}
                rot={card.rot}
                speed={card.speed}
                progress={teamProg}
                className={`relative w-[240px] sm:w-[270px] h-[310px] sm:h-[340px] rounded-3xl overflow-hidden border-[8px] border-ivory shadow-[0_20px_45px_rgba(45,32,27,0.16)] transition-transform duration-300 hover:scale-105 hover:z-20 ${
                  i > 0 ? "lg:-ml-3" : ""
                }`}
              >
                <Image
                  src={card.image}
                  alt={card.label}
                  fill
                  className="object-cover"
                />
              </ScrollCard>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 07 COLLABORATE: WANT TO BUILD WITH US? ────────────────────────── */}
      <section className="pb-24">
        <IndexBar num="07" label="COLLABORATE" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-12">
          <AnimateOnScroll className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4">
              <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown">
                Want to <em className="italic text-copper-deep">build</em>
                <br />
                with us?
              </h2>
            </div>

            <div className="lg:col-span-4 relative aspect-[5/4] rounded-[1.7rem] overflow-hidden border border-brown/10">
              <Image
                src="/images/hand-jar.jpg"
                alt="Build with Turtle"
                fill
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-4 space-y-6">
              <p className="text-base leading-[1.6] text-brown-light">
                We’re always looking for Gen-Z creators, photographers, and skincare
                enthusiasts to co-create campaigns and stories with Turtle.
              </p>
              <Link
                href="/collaborate"
                className="inline-flex items-center gap-2 h-[44px] px-7 rounded-full border border-brown text-brown text-sm font-medium hover:bg-brown hover:text-ivory transition-colors"
              >
                Apply to collaborate
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </div>
  );
}
