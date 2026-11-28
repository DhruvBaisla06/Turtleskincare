"use client";

import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

const categoryColors = [
  "from-gold/30 to-peach/20",
  "from-sky/30 to-mint/20",
  "from-lavender/30 to-pink/20",
  "from-mint/30 to-sage-light/20",
  "from-pink/30 to-lavender-light/20",
  "from-peach/30 to-gold/20",
];

export function CategorySection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimateOnScroll className="text-center mb-14">
          <span className="text-sm font-medium text-sage-dark uppercase tracking-wider">
            Explore
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brown mt-2 mb-4">
            Shop by Category
          </h2>
          <p className="text-muted max-w-md mx-auto">
            Find the perfect products for your skin. From daily essentials to
            targeted treatments.
          </p>
        </AnimateOnScroll>

        <StaggerOnScroll className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {CATEGORIES.map((cat, i) => (
            <StaggerItem key={cat.slug}>
              <Link
                href={`/shop?category=${cat.slug}`}
                className="group block"
              >
                <div
                  className={`aspect-square rounded-3xl bg-gradient-to-br ${categoryColors[i]} flex flex-col items-center justify-center gap-3 transition-all duration-500 group-hover:scale-[1.03] group-hover:shadow-lg border border-white/60`}
                >
                  <span className="text-4xl sm:text-5xl group-hover:scale-110 transition-transform duration-300">
                    {cat.emoji}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-brown text-center px-2">
                    {cat.name}
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
