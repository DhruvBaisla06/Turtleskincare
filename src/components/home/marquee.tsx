"use client";

export function MarqueeSection() {
  const phrase = "RADIANT RENEWAL. SCIENCE MEETS NATURE. • BRIGHTEN • FIRM • HYDRATE • ";

  return (
    <section className="relative py-12 sm:py-16 bg-alabaster border-y border-brown/10 overflow-hidden">
      {/* Top Right Metadata */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 mb-4 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-muted">
        <span>04 / 08 — FORMULATION</span>
        <span>SCIENCE / MEETS / NATURE</span>
      </div>

      {/* Giant Serif Marquee */}
      <div className="overflow-hidden whitespace-nowrap">
        <div className="animate-marquee inline-flex items-center">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="font-serif font-light uppercase text-4xl sm:text-6xl lg:text-7xl tracking-[0.04em] text-brown/85 mx-4"
            >
              {phrase}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Attributes */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 mt-4 flex justify-end text-[10px] uppercase tracking-[0.25em] text-copper-deep">
        <span>BRIGHTEN • FIRM • HYDRATE</span>
      </div>
    </section>
  );
}
