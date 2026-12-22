"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { PRODUCTS } from "@/lib/constants";
import { useProductAdminStore, type AnyProduct } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

const SKIN_TYPES = [
  {
    id: "All Skin Types",
    label: "All Skin Types",
    desc: "Complete Turtle collection suitable for every skin type",
  },
  {
    id: "Dry Skin",
    label: "Dry Skin",
    desc: "Deeply hydrating creams, gentle cleansers & barrier care",
  },
  {
    id: "Oily Skin",
    label: "Oily Skin",
    desc: "Lightweight, non-comedogenic & oil-balancing formulas",
  },
  {
    id: "Combination Skin",
    label: "Combination Skin",
    desc: "Balanced hydration that keeps T-zone shine in check",
  },
  {
    id: "Sensitive Skin",
    label: "Sensitive Skin",
    desc: "Soothing, gentle formulas for calm, happy skin",
  },
  {
    id: "Normal Skin",
    label: "Normal Skin",
    desc: "Daily essentials to maintain glow & barrier health",
  },
  {
    id: "Acne-Prone Skin",
    label: "Acne-Prone Skin",
    desc: "Pore-clearing & calming care without stripping moisture",
  },
  {
    id: "Dull Skin",
    label: "Dull Skin",
    desc: "Brightening & radiance-boosting daily treatments",
  },
] as const;

export default function SkinTypePage() {
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const [mounted, setMounted] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("All Skin Types");

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get("type");
    if (typeParam && SKIN_TYPES.some((t) => t.id.toLowerCase() === typeParam.toLowerCase())) {
      const matched = SKIN_TYPES.find((t) => t.id.toLowerCase() === typeParam.toLowerCase());
      if (matched) setSelectedType(matched.id);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    const baseList: AnyProduct[] = mounted
      ? [...customProducts, ...PRODUCTS].filter((p) => !overrides[p.id]?.deleted)
      : [...PRODUCTS];

    if (selectedType === "All Skin Types") {
      return baseList;
    }

    const exactMatches = baseList.filter((p) =>
      (p.skinTypes as readonly string[]).includes(selectedType)
    );
    const universalMatches = baseList.filter(
      (p) =>
        !(p.skinTypes as readonly string[]).includes(selectedType) &&
        (p.skinTypes as readonly string[]).includes("All Skin Types")
    );

    return [...exactMatches, ...universalMatches];
  }, [selectedType, mounted, customProducts, overrides]);

  const activeInfo = SKIN_TYPES.find((t) => t.id === selectedType) ?? SKIN_TYPES[0];

  return (
    <div className="bg-transparent text-brown overflow-x-clip pb-24">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey="skinType"
              fallback="/images/macro-skin.jpg"
              alt="Shop by Skin Type"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#DFC8AC] mb-3">
                SHOP BY SKIN TYPE
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                Curated for your{" "}
                <em className="italic text-[#B58454]">skin.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Skin Type Selector + Filtered Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Skin Type Pills */}
        <div className="flex flex-wrap gap-2.5 pb-6 border-b border-brown/12">
          {SKIN_TYPES.map((type) => {
            const active = selectedType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedType(type.id)}
                className={`px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] transition-all cursor-pointer ${
                  active
                    ? "bg-brown text-ivory font-medium shadow-sm"
                    : "bg-[#DFC8AC] border border-brown/12 text-brown-light hover:border-brown/35 hover:text-brown"
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        {/* Active Skin Type Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 py-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-brown">
              {activeInfo.label}
            </h2>
            <p className="text-sm text-brown-light mt-1">{activeInfo.desc}</p>
          </div>
          <span className="text-xs font-mono uppercase tracking-[0.16em] text-muted">
            {filteredProducts.length} Products
          </span>
        </div>

        {/* 4-Column Product Grid */}
        <StaggerOnScroll
          key={selectedType}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14"
        >
          {filteredProducts.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} />
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </section>
    </div>
  );
}
