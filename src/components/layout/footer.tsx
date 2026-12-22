"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FOOTER_LINKS, BRAND } from "@/lib/constants";
import { useSiteContentStore } from "@/lib/store";
import { ArrowRight } from "lucide-react";

export function Footer() {
  const footerTagline = useSiteContentStore((s) => s.siteContent.footerTagline);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <footer className="bg-cream border-t border-brown/10">
      {/* Editorial Newsletter */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-20 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-copper-deep mb-4">
          SKIN, CONSIDERED
        </p>
        <h3 className="font-serif text-4xl sm:text-5xl font-normal uppercase tracking-tight text-brown mb-4">
          JOIN THE RITUAL.
        </h3>
        <p className="text-brown-light text-sm max-w-md mx-auto mb-8 leading-relaxed">
          Early access to small-batch drops, ingredient deep dives, and quiet
          luxury skincare notes from Turtle.
        </p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 px-6 py-3.5 rounded-full bg-porcelain border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper transition-colors"
          />
          <button
            type="submit"
            className="btn-pill bg-brown text-ivory px-7 py-3.5"
          >
            Subscribe
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Links */}
      <div className="border-t border-brown/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            <div className="col-span-2 md:col-span-1">
              <Link
                href="/"
                scroll={true}
                aria-label="Turtle Skincare Home"
                className="inline-block mb-4"
              >
                <Image
                  src="/images/turtle-logo.png"
                  alt="Turtle Skincare"
                  width={150}
                  height={60}
                  className="h-12 w-auto object-contain"
                />
              </Link>
              <p className="text-brown-light text-xs leading-relaxed mb-6 max-w-[220px]">
                {mounted ? footerTagline : `${BRAND.tagline} Thoughtful, accessible skincare crafted for young India.`}
              </p>
              <div className="flex gap-4 text-[11px] uppercase tracking-[0.18em] text-brown-light">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brown transition-colors"
                >
                  Instagram
                </a>
                <a
                  href="https://www.linkedin.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brown transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title}>
                <h4 className="text-[10px] font-semibold text-brown uppercase tracking-[0.22em] mb-5">
                  {title}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-brown-light text-xs hover:text-brown transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-brown/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted text-[11px] tracking-[0.1em] uppercase">
            © 2026 TURTLE SKINCARE. ALL RIGHTS RESERVED.
          </p>
          <p className="text-muted text-[11px] tracking-[0.1em] uppercase">
            CRAFTED BY WEBLYTECH
          </p>
        </div>
      </div>
    </footer>
  );
}
