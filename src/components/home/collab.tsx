"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/motion";

export function CollabSection() {
  return (
    <section className="py-24 sm:py-28 bg-alabaster">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 text-center">
        <AnimateOnScroll>
          <p className="text-[10px] uppercase tracking-[0.22em] text-copper-deep mb-4">
            CREATOR COLLECTIVE
          </p>
          <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl lg:text-6xl text-brown tracking-tight mb-5">
            COLLABORATE WITH TURTLE.
          </h2>
          <p className="text-sm sm:text-base text-brown-light max-w-lg mx-auto mb-8 leading-relaxed">
            Photographers, skincare storytellers, and Gen-Z creators — let&apos;s
            craft campaigns together.
          </p>
          <Link
            href="/collaborate"
            className="btn-pill bg-brown text-ivory px-8 py-4"
          >
            Apply Now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
