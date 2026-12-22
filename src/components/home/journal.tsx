"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { JOURNAL_POSTS } from "@/lib/constants";
import { useJournalStore, useSiteContentStore } from "@/lib/store";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export function JournalSection() {
  const customPosts = useJournalStore((s) => s.customPosts);
  const journalHeading = useSiteContentStore((s) => s.siteContent.journalHeading);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const posts = mounted ? [...customPosts, ...JOURNAL_POSTS].slice(0, 4) : JOURNAL_POSTS.slice(0, 4);

  return (
    <section className="py-24 sm:py-32 bg-alabaster border-b border-brown/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-copper-deep mb-3">
              EDITORIAL
            </p>
            <h2 className="font-serif font-light uppercase text-4xl sm:text-5xl text-brown tracking-tight">
              {mounted ? journalHeading : "SKIN JOURNAL."}
            </h2>
          </div>
          <Link
            href="/journal"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
          >
            Read All Articles
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </AnimateOnScroll>

        <StaggerOnScroll className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {posts.map((post, i) => (
            <StaggerItem key={post.id}>
              <Link href={`/journal/${post.slug}`} className="group block h-full">
                <div className="bg-porcelain rounded-3xl p-6 border border-brown/10 h-full flex flex-col justify-between transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-lg">
                  <div>
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-muted mb-5">
                      <span className="text-copper-deep font-medium">
                        {post.category}
                      </span>
                      <span>0{i + 1}</span>
                    </div>
                    <h3 className="font-serif text-xl text-brown leading-snug mb-3 group-hover:text-copper-deep transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-brown-light line-clamp-3 leading-relaxed mb-6">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-brown/10 text-[11px] text-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-brown group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
