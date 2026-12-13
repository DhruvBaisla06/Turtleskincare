"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, ChevronDown, X, Search } from "lucide-react";
import type { Product } from "@/lib/constants";
import { useProductAdminStore, type AnyProduct } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

type SortOption = "featured" | "price-low" | "price-high" | "newest";

const SUB_COLLECTIONS = [
  { label: "ALL", slug: "all", image: "/images/hero-jar.jpg" },
  { label: "SUN CARE", slug: "sun-protection", image: "/images/hand-jar.jpg" },
  { label: "MISTS", slug: "face-mist-toner", image: "/images/macro-skin.jpg" },
  { label: "SERUMS", slug: "serum", image: "/images/hero-jar.jpg" },
  { label: "MOISTURISER", slug: "moisturiser", image: "/images/hand-jar.jpg" },
  { label: "CLEANSERS", slug: "face-wash", image: "/images/skin-motion.jpg" },
] as const;

const SKIN_TYPE_FILTERS = [
  "All Skin Types",
  "Oily Skin",
  "Dry Skin",
  "Sensitive Skin",
  "Acne-Prone Skin",
] as const;

export function CollectionView({
  products,
  bannerTitle,
  bannerHighlight,
  bannerSubtitle,
  bannerImage = "/images/macro-skin.jpg",
  showSubCollections = true,
}: {
  products: readonly Product[];
  bannerTitle: string;
  bannerHighlight: string;
  bannerSubtitle: string;
  bannerImage?: string;
  showSubCollections?: boolean;
}) {
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const mergedProducts: AnyProduct[] = useMemo(() => {
    if (!mounted) return [...products];
    const combined: AnyProduct[] = showSubCollections
      ? [...customProducts, ...products]
      : [...customProducts.filter((c) => c.isBestseller), ...products];
    return combined.filter((p) => !overrides[p.id]?.deleted);
  }, [mounted, customProducts, products, overrides, showSubCollections]);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    const q = params.get("q");
    if (cat) {
      setSelectedCategory(cat);
      setDraftCategory(cat);
    }
    if (q) {
      setSearch(q);
    }
  }, []);

  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // Draft state inside Filter drawer before clicking APPLY
  const [draftCategory, setDraftCategory] = useState<string>("all");
  const [draftSkinTypes, setDraftSkinTypes] = useState<string[]>([]);

  const openFilter = () => {
    setDraftCategory(selectedCategory);
    setDraftSkinTypes(selectedSkinTypes);
    setSortOpen(false);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setSelectedCategory(draftCategory);
    setSelectedSkinTypes(draftSkinTypes);
    setFilterOpen(false);
  };

  const toggleDraftSkin = (skin: string) => {
    setDraftSkinTypes((prev) =>
      prev.includes(skin) ? prev.filter((s) => s !== skin) : [...prev, skin]
    );
  };

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) + selectedSkinTypes.length;
  const draftCount =
    (draftCategory !== "all" ? 1 : 0) + draftSkinTypes.length;

  const filtered = useMemo(() => {
    let list = [...mergedProducts];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedSkinTypes.length > 0) {
      list = list.filter((p) =>
        p.skinTypes.some((st) => selectedSkinTypes.includes(st))
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.category.includes(q)
      );
    }

    switch (sort) {
      case "price-low":
        list.sort(
          (a, b) => a.variants[0].sellingPrice - b.variants[0].sellingPrice
        );
        break;
      case "price-high":
        list.sort(
          (a, b) => b.variants[0].sellingPrice - a.variants[0].sellingPrice
        );
        break;
      case "newest":
        list.reverse();
        break;
      case "featured":
      default:
        list.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
        break;
    }

    return list;
  }, [mergedProducts, selectedCategory, selectedSkinTypes, search, sort]);

  const sortLabels: Record<SortOption, string> = {
    featured: "Featured",
    "price-low": "Price: Low to High",
    "price-high": "Price: High to Low",
    newest: "Newest",
  };

  return (
    <div className="bg-transparent text-brown">
      {/* ─── 1. INSET ROUNDED COLLECTION BANNER (dyou.co style) ───────────── */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-6">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[350px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey={showSubCollections ? "shop" : "bestsellers"}
              fallback={bannerImage}
              alt={bannerTitle}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#E8D5A0] mb-3">
                {bannerSubtitle}
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F5EFE6]">
                {bannerTitle}{" "}
                <em className="italic text-[#F5C451]">{bannerHighlight}</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* ─── 2. SUB-COLLECTION THUMBNAIL STRIP ─────────────────────────────── */}
      {showSubCollections && (
        <section className="px-4 sm:px-10 lg:px-16 py-8 sm:py-10">
          <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-7 overflow-x-auto hide-scrollbar py-2">
            {SUB_COLLECTIONS.map((sub) => {
              const active = selectedCategory === sub.slug;
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => setSelectedCategory(sub.slug)}
                  className="group flex flex-col items-center shrink-0 cursor-pointer"
                >
                  <div
                    className={`w-[126px] h-[90px] sm:w-[152px] sm:h-[112px] p-1.5 rounded-2xl transition-all duration-400 ${
                      active
                        ? "border border-brown shadow-[0_0_10px_rgba(45,32,27,0.32)]"
                        : "border border-transparent group-hover:shadow-[0_0_12px_rgba(158,99,82,0.28)]"
                    }`}
                  >
                    <div className="relative w-full h-full rounded-xl overflow-hidden bg-alabaster">
                      <Image
                        src={sub.image}
                        alt={sub.label}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center text-[13px] font-sans uppercase tracking-[0.04em] text-brown">
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-brown mr-2 inline-block" />
                    )}
                    <span className={active ? "font-medium" : "text-brown-light"}>
                      {sub.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ─── 3. SPLIT FILTER & SORT TOP BAR ────────────────────────────────── */}
      <section className="px-4 sm:px-10 pb-6 border-b border-brown/10">
        <div className="flex items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={openFilter}
              className="inline-flex items-center gap-2 text-sm text-brown hover:text-copper-deep transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 stroke-[1.5]" />
              <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>

            {/* Quick inline search */}
            <div className="hidden sm:flex items-center gap-2 bg-ivory/70 border border-brown/10 rounded-full px-3.5 py-1.5">
              <Search className="w-3.5 h-3.5 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="bg-transparent text-xs text-brown placeholder:text-muted focus:outline-none w-36"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-muted hover:text-brown"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFilterOpen(false);
              setSortOpen(true);
            }}
            className="inline-flex items-center gap-1.5 text-sm text-brown hover:text-copper-deep transition-colors cursor-pointer"
          >
            <span>Sort By: {sortLabels[sort]}</span>
            <ChevronDown className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>
      </section>

      {/* ─── 4. 3-COLUMN EDITORIAL PRODUCT GRID ────────────────────────────── */}
      <section className="px-4 sm:px-10 pt-10 pb-20">
        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-serif text-3xl text-brown mb-2">
              No products match those filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedSkinTypes([]);
                setSearch("");
              }}
              className="mt-4 btn-pill bg-brown text-ivory"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <StaggerOnScroll
            key={`${selectedCategory}-${sort}-${selectedSkinTypes.join(",")}`}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 sm:gap-x-8 sm:gap-y-14"
          >
            {filtered.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerOnScroll>
        )}
      </section>

      {/* ─── 5. PRE-FOOTER FULL-WIDTH EDITORIAL STRIP ──────────────────────── */}
      <section className="relative h-[220px] sm:h-[256px] overflow-hidden border-t border-brown/10">
        <Image
          src="/images/skin-motion.jpg"
          alt="Turtle Skincare"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
          <span className="font-serif text-5xl sm:text-7xl font-light tracking-[0.12em] uppercase text-[#F5EFE6]">
            TURTLE<sup className="text-xl align-super">™</sup>
          </span>
        </div>
      </section>

      {/* ─── LEFT-ALIGNED FLOATING FILTER DRAWER ───────────────────────────── */}
      <AnimatePresence>
        {filterOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilterOpen(false)}
              className="fixed inset-0 bg-obsidian/35 backdrop-blur-[2px] z-50"
            />
            <motion.div
              initial={{ x: "-100%", opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed left-3 sm:left-5 top-3 sm:top-5 bottom-3 sm:bottom-5 w-[calc(100%-24px)] max-w-md bg-[#12100E] border border-white/10 rounded-2xl z-50 shadow-2xl flex flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-brown/10">
                  <h2 className="font-serif text-3xl text-brown">Filter By</h2>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={applyFilters}
                      className="bg-brown text-ivory text-xs uppercase tracking-[0.12em] font-medium px-5 py-2.5 rounded-full hover:bg-brown/90 transition-colors cursor-pointer"
                    >
                      APPLY ({draftCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      className="p-2 text-brown-light hover:text-brown"
                      aria-label="Close filter drawer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="py-6 space-y-8 overflow-y-auto max-h-[65vh]">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">
                      CATEGORY
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SUB_COLLECTIONS.map((sub) => {
                        const active = draftCategory === sub.slug;
                        return (
                          <button
                            key={sub.slug}
                            type="button"
                            onClick={() => setDraftCategory(sub.slug)}
                            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.06em] transition-all cursor-pointer ${
                              active
                                ? "bg-alabaster border border-brown text-brown font-medium"
                                : "bg-porcelain border border-transparent text-brown-light hover:border-brown/25"
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-muted mb-3">
                      SKIN TYPE
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SKIN_TYPE_FILTERS.map((skin) => {
                        const active = draftSkinTypes.includes(skin);
                        return (
                          <button
                            key={skin}
                            type="button"
                            onClick={() => toggleDraftSkin(skin)}
                            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.06em] transition-all cursor-pointer ${
                              active
                                ? "bg-alabaster border border-brown text-brown font-medium"
                                : "bg-porcelain border border-transparent text-brown-light hover:border-brown/25"
                            }`}
                          >
                            {skin}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDraftCategory("all");
                  setDraftSkinTypes([]);
                }}
                className="text-xs uppercase tracking-[0.16em] text-muted hover:text-brown underline self-start cursor-pointer"
              >
                Clear all filters
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─── LEFT-ALIGNED FLOATING SORT DRAWER ─────────────────────────────── */}
      <AnimatePresence>
        {sortOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSortOpen(false)}
              className="fixed inset-0 bg-obsidian/35 backdrop-blur-[2px] z-50"
            />
            <motion.div
              initial={{ x: "-100%", opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed left-3 sm:left-5 top-3 sm:top-5 bottom-3 sm:bottom-5 w-[calc(100%-24px)] max-w-sm bg-[#12100E] border border-white/10 rounded-2xl z-50 shadow-2xl p-6 sm:p-8 flex flex-col"
            >
              <div className="flex items-center justify-between pb-6 border-b border-brown/10">
                <h2 className="font-serif text-3xl text-brown">Sort By</h2>
                <button
                  type="button"
                  onClick={() => setSortOpen(false)}
                  className="p-2 text-brown-light hover:text-brown"
                  aria-label="Close sort drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="py-6 flex flex-col gap-2.5">
                {(Object.keys(sortLabels) as SortOption[]).map((key) => {
                  const active = sort === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSort(key);
                        setSortOpen(false);
                      }}
                      className={`text-left px-5 py-3.5 rounded-full text-xs uppercase tracking-[0.08em] transition-all cursor-pointer ${
                        active
                          ? "bg-alabaster border border-brown text-brown font-medium"
                          : "bg-porcelain border border-transparent text-brown-light hover:border-brown/25"
                      }`}
                    >
                      {sortLabels[key]}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
