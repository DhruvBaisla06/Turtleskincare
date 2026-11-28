"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShoppingBag, Heart, Search, ArrowRight } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { useCartStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const totalItems = useCartStore((s) => s.totalItems());
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-500",
        scrolled
          ? "glass"
          : "bg-porcelain/75 backdrop-blur-md border-b border-brown/8"
      )}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 -ml-2 hover:bg-sand/50 rounded-full transition-colors text-brown"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center group shrink-0">
            <Image
              src="/images/turtle-logo.png"
              alt="Turtle Skincare"
              width={136}
              height={54}
              priority
              className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Center: Clean Horizontal Links with Active Dot */}
          <div className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-2 text-[13px] tracking-[0.04em] transition-colors",
                    isActive
                      ? "text-brown font-medium"
                      : "text-brown-light hover:text-brown"
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-dot"
                      className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brown"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Minimalist Line Icons + Espresso Pill CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/shop"
              className="p-2 hover:bg-sand/50 rounded-full transition-colors text-brown-light hover:text-brown hidden sm:flex"
              aria-label="Search products"
            >
              <Search className="w-[18px] h-[18px] stroke-[1.5]" />
            </Link>
            <Link
              href="/wishlist"
              className="p-2 hover:bg-sand/50 rounded-full transition-colors text-brown-light hover:text-brown hidden sm:flex"
              aria-label="Wishlist"
            >
              <Heart className="w-[18px] h-[18px] stroke-[1.5]" />
            </Link>
            <button
              onClick={openCart}
              className="p-2 hover:bg-sand/50 rounded-full transition-colors relative text-brown-light hover:text-brown"
              aria-label="Cart"
            >
              <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
              {totalItems > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 bg-coral text-ivory text-[9px] font-semibold rounded-full flex items-center justify-center"
                >
                  {totalItems}
                </motion.span>
              )}
            </button>
            <Link
              href="/shop"
              className="hidden sm:inline-flex items-center gap-1.5 bg-brown text-ivory text-xs font-medium px-5 py-2.5 rounded-full hover:bg-brown/90 transition-all hover:shadow-md"
            >
              Shop Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-brown/10 bg-porcelain"
          >
            <div className="px-5 py-6 space-y-1">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="block py-3 px-4 font-serif text-2xl text-brown hover:bg-alabaster rounded-2xl transition-colors"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <div className="pt-4 flex gap-3 px-2">
                <Link
                  href="/shop"
                  onClick={() => setIsOpen(false)}
                  className="btn-pill bg-brown text-ivory flex-1"
                >
                  Shop Now <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/account"
                  onClick={() => setIsOpen(false)}
                  className="btn-pill border border-brown/20 text-brown flex-1"
                >
                  Account
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
