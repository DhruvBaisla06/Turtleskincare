"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Clock, ArrowUpRight, X } from "lucide-react";
import { JOURNAL_POSTS } from "@/lib/constants";
import {
  AnimateOnScroll,
  StaggerOnScroll,
  StaggerItem,
} from "@/components/ui/motion";

const postVisuals = [
  "/images/macro-skin.jpg",
  "/images/skin-motion.jpg",
  "/images/hand-jar.jpg",
  "/images/hero-jar.jpg",
];

export default function JournalPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(new Set(JOURNAL_POSTS.map((p) => p.category))),
  ];

  const filtered = useMemo(() => {
    return JOURNAL_POSTS.filter((post) => {
      const matchesCat =
        selectedCategory === "All" || post.category === selectedCategory;
      const matchesQuery =
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [search, selectedCategory]);

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-8">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-white/10">
            <Image
              src="/images/macro-skin.jpg"
              alt="The Skin Journal"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F0B44C] mb-3">
                THE SKIN JOURNAL · EDITORIAL
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F7F0E8]">
                Honest skincare. Zero{" "}
                <em className="italic text-[#F5C451]">gatekeeping.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Filter Pills + Search Bar */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 border-b border-white/12 mb-12">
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
                      ? "bg-[#F7F0E8] text-[#160E0B] font-medium"
                      : "bg-[#160E0B]/60 border border-white/12 text-brown-light hover:border-white/30"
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
              className="w-full pl-9 pr-8 py-2.5 rounded-full bg-[#160E0B]/70 border border-white/12 text-xs text-[#F7F0E8] placeholder:text-muted focus:outline-none focus:border-[#F0B44C]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-[#F7F0E8]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Staggered Editorial Articles Grid */}
        <StaggerOnScroll
          key={`${selectedCategory}-${search}`}
          className="grid sm:grid-cols-2 gap-x-6 gap-y-16"
        >
          {filtered.map((post, i) => (
            <StaggerItem key={post.id}>
              <Link href={`/journal/${post.slug}`} className="group block">
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 mb-5">
                  <Image
                    src={postVisuals[i % postVisuals.length]}
                    alt={post.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 bg-[#160E0B]/80 backdrop-blur-sm border border-white/15 text-[#F0B44C] text-[10px] font-mono uppercase tracking-[0.18em] px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                  <span className="absolute top-4 right-4 text-[11px] font-mono text-[#F7F0E8]/80">
                    0{i + 1}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-serif font-normal text-2xl sm:text-3xl leading-[1.12] tracking-[-0.02em] text-[#F7F0E8] group-hover:text-[#F5C451] transition-colors">
                    {post.title}
                  </h2>
                  <ArrowUpRight className="w-5 h-5 text-[#F0B44C] shrink-0 mt-1 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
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
