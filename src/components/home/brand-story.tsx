"use client";

import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";

export function BrandStorySection() {
  return (
    <section className="py-20 sm:py-28 bg-gradient-to-br from-sage-light/20 via-background to-peach/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image side */}
          <AnimateOnScroll variants={fadeLeft}>
            <div className="relative">
              <div className="aspect-[4/5] rounded-[2.5rem] bg-gradient-to-br from-sage/30 to-peach/20 flex items-center justify-center overflow-hidden">
                <div className="text-center">
                  <span className="text-8xl block mb-4 animate-float">🐢</span>
                  <span className="text-6xl block">🌿</span>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -bottom-4 -right-4 sm:bottom-8 sm:-right-6 bg-white rounded-2xl shadow-xl p-4 sm:p-5 max-w-[200px]">
                <p className="font-serif text-lg font-bold text-brown mb-1">
                  Est. 2026
                </p>
                <p className="text-xs text-muted">
                  Made with 🤍 in India, for India.
                </p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Text side */}
          <AnimateOnScroll variants={fadeRight}>
            <span className="text-sm font-medium text-sage-dark uppercase tracking-wider">
              Our Story
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brown mt-2 mb-6 leading-tight">
              Meet Turtle — skincare that{" "}
              <span className="text-sage-dark">gets you</span> 🐢
            </h2>
            <div className="space-y-4 text-brown-light leading-relaxed">
              <p>
                Turtle began with a simple belief:{" "}
                <strong className="text-brown">
                  skincare should be accessible
                </strong>{" "}
                without making people compromise their everyday budgets.
              </p>
              <p>
                After studying in Australia, our founder{" "}
                <strong className="text-brown">Zannat</strong> returned to India
                and noticed a gap in the skincare market. Premium skincare often
                came at expensive prices, while affordable alternatives didn&apos;t
                always inspire the same confidence.
              </p>
              <p>
                She envisioned a brand that could make skincare more approachable
                for India&apos;s younger generation — with{" "}
                <strong className="text-brown">accessible pricing</strong>,{" "}
                <strong className="text-brown">thoughtful formulations</strong>,
                and a{" "}
                <strong className="text-brown">refreshing approach</strong> to
                everyday beauty.
              </p>
              <p>
                Today, Turtle aims to encourage young people to build consistent
                skincare habits and feel confident in their own skin. 💚
              </p>
            </div>
            <div className="mt-8 flex gap-6">
              {[
                { number: "10+", label: "Products" },
                { number: "2K+", label: "Happy Turtles" },
                { number: "4.8", label: "Avg Rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl font-bold text-brown">
                    {stat.number}
                  </p>
                  <p className="text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
