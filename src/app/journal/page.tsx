"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Clock, ArrowUpRight, X } from "lucide-react";
import { JOURNAL_POSTS } from "@/lib/constants";
import { useJournalStore } from "@/lib/store";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
} from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

const postVisuals = [
  "/images/macro-skin.jpg",
  "/images/skin-motion.jpg",
  "/images/hand-jar.jpg",
  "/images/hero-jar.jpg",
];

export default function JournalPage() {
  const customPosts = useJournalStore((s) => s.customPosts);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    setMounted(true);
  }, []);

  const allPosts = useMemo(
    () => (mounted ? [...customPosts, ...JOURNAL_POSTS] : [...JOURNAL_POSTS]),
    [mounted, customPosts]
  );

  const categories = [
    "All",
    ...Array.from(new Set(allPosts.map((p) => p.category))),
  ];

  const filtered = useMemo(() => {
    return allPosts.filter((post) => {
      const matchesCat =
        selectedCategory === "All" || post.category === selectedCategory;
      const matchesQuery =
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [allPosts, search, selectedCategory]);

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-8">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey="journal"
              fallback="/images/macro-skin.jpg"
              alt="The Skin Journal"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#DFC8AC] mb-3">
                THE SKIN JOURNAL · EDITORIAL
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                Honest skincare. Zero{" "}
                <em className="italic text-[#B58454]">gatekeeping.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Filter Pills + Search Bar */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 border-b border-brown/12 mb-12">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.08em] transition-all cursor-pointer ${
                    active
                      ? "bg-brown text-ivory font-medium"
                      : "bg-[#DFC8AC] border border-brown/12 text-brown-light hover:border-brown/30 hover:text-brown"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-full bg-[#DFC8AC] border border-brown/12 text-xs text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-brown"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Staggered Editorial Articles Grid */}
        <StaggerOnScroll
          key={`${selectedCategory}-${search}`}
          className="grid sm:grid-cols-2 gap-8 lg:gap-10"
        >
          {filtered.map((post, i) => (
            <StaggerItem key={post.id}>
              <Link
                href={`/journal/${post.slug}`}
                className="group block bg-porcelain/75 rounded-3xl p-4 sm:p-5 border border-brown/10 hover:border-copper-deep/40 hover:shadow-lg transition-all duration-300"
              >
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-brown/10 mb-5">
                  <Image
                    src={
                      post.id.startsWith("jrn_") && post.image
                        ? post.image
                        : postVisuals[i % postVisuals.length]
                    }
                    alt={post.title}
                    fill
                    unoptimized={post.image?.startsWith("http") || post.image?.startsWith("data:")}
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#332722]/45 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 bg-[#F8F1E7]/90 backdrop-blur-sm border border-brown/12 text-brown text-[10px] font-mono uppercase tracking-[0.18em] px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                  <span className="absolute top-4 right-4 text-[11px] font-mono text-[#F8F1E7]/90">
                    0{i + 1}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-serif font-normal text-2xl sm:text-3xl leading-[1.12] tracking-[-0.02em] text-brown group-hover:text-copper-deep transition-colors">
                    {post.title}
                  </h2>
                  <ArrowUpRight className="w-5 h-5 text-copper-deep shrink-0 mt-1 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <p className="text-sm text-brown-light leading-relaxed mt-2.5 line-clamp-2">
                  {post.excerpt}
                </p>

                <div className="flex items-center gap-4 mt-4 text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {post.readTime}
                  </span>
                  <span>·</span>
                  <span>{post.date}</span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </section>
    </div>
  );
}
