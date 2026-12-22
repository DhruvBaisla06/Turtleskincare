"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Clock, Share2, Check } from "lucide-react";
import { JOURNAL_POSTS } from "@/lib/constants";
import { useJournalStore } from "@/lib/store";
import { AnimateOnScroll } from "@/components/ui/motion";

function JournalDetailContent() {
  const params = useParams();
  const slug = params.slug as string;
  const customPosts = useJournalStore((s) => s.customPosts);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const allPosts = mounted ? [...customPosts, ...JOURNAL_POSTS] : [...JOURNAL_POSTS];
  const post = allPosts.find((p) => p.slug === slug);
  const [copied, setCopied] = useState(false);

  if (!post) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
        <div>
          <h1 className="font-serif text-3xl text-brown mb-3">
            Article not found
          </h1>
          <Link
            href="/journal"
            className="btn-pill bg-brown text-ivory mt-4 inline-flex"
          >
            Back to Skin Journal
          </Link>
        </div>
      </div>
    );
  }

  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 2);
  const customContent = "content" in post ? String(post.content || "") : "";

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article className="bg-transparent text-brown pb-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-8">
        <nav className="flex items-center gap-1.5 text-xs font-mono text-muted mb-8">
          <Link href="/" className="hover:text-brown transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/journal" className="hover:text-brown transition-colors">
            Skin Journal
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-brown font-medium truncate">{post.title}</span>
        </nav>

        <AnimateOnScroll>
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-brown bg-[#DFC8AC] border border-brown/12 px-3 py-1 rounded-full">
              {post.category}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-mono text-muted">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
            <span className="text-xs font-mono text-muted">{post.date}</span>
          </div>

          <h1 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl text-brown mb-8 leading-[1.04] tracking-[-0.03em]">
            {post.title}
          </h1>

          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden border border-brown/10 mb-10">
            <Image
              src={post.id.startsWith("jrn_") && post.image ? post.image : "/images/macro-skin.jpg"}
              alt={post.title}
              fill
              priority
              unoptimized={post.image?.startsWith("http") || post.image?.startsWith("data:")}
              className="object-cover"
            />
          </div>

          <div className="space-y-5 text-brown-light leading-[1.7] text-base sm:text-[17px]">
            <p className="text-brown text-lg font-medium">{post.excerpt}</p>
            {customContent ? (
              customContent.split(/\n+/).map((para, idx) => <p key={idx}>{para}</p>)
            ) : (
              <>
                <p>
                  Building a consistent skincare routine doesn&apos;t have to be
                  complicated or expensive. The secret is understanding what your skin
                  actually needs every day: gentle cleansing, targeted hydration, and
                  reliable sun protection.
                </p>
                <h2 className="font-serif text-3xl font-normal text-brown pt-4">
                  Keep It Simple, Keep It Consistent
                </h2>
                <p>
                  Whether you&apos;re just starting out or refining your daily ritual,
                  focus on listening to your skin. Introduce one product at a time,
                  give it 2–4 weeks to show results, and never skip your morning SPF.
                </p>
              </>
            )}
          </div>

          <div className="mt-10 pt-6 border-t border-brown/12 flex items-center justify-between">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-muted">
              Found this helpful?
            </p>
            <button
              type="button"
              onClick={handleShare}
              className="btn-pill bg-[#DFC8AC] border border-brown/15 text-brown text-xs py-2.5 px-5 hover:border-copper-deep"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-copper-deep" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
              {copied ? "Link Copied" : "Share Article"}
            </button>
          </div>
        </AnimateOnScroll>

        {/* Related */}
        <div className="mt-16 pt-10 border-t border-brown/12">
          <h3 className="font-serif text-3xl text-brown mb-6">
            More from Skin Journal
          </h3>
          <div className="grid sm:grid-cols-2 gap-5">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/journal/${r.slug}`}
                className="p-6 rounded-3xl bg-[#DFC8AC] border border-brown/10 hover:border-copper transition-all"
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-copper-deep">
                  {r.category}
                </span>
                <h4 className="font-serif text-xl text-brown mt-2 mb-2">
                  {r.title}
                </h4>
                <p className="text-xs text-brown-light line-clamp-2">
                  {r.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function JournalDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-muted">
          Loading...
        </div>
      }
    >
      <JournalDetailContent />
    </Suspense>
  );
}
