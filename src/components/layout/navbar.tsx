"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShoppingBag, Search, User, Heart, ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { NAV_LINKS, PRODUCTS } from "@/lib/constants";
import { useCartStore, useWishlistStore, useSaleStore, useSearchStore } from "@/lib/store";
import { cn, formatPrice } from "@/lib/utils";

const LEFT_LINKS = NAV_LINKS.slice(0, 4); // Shop, Bestsellers, Routines, Skin Type
const RIGHT_LINKS = NAV_LINKS.slice(4); // About, Skin Journal, Collaborate

const TOP_PICKS = [
  { name: "Sunscreen Spray", slug: "sunscreen-spray", img: "/images/products/sunscreen-spray.jpg", bg: "#E8CFC3" },
  { name: "Sunscreen Cream", slug: "sunscreen-cream", img: "/images/hero-jar.jpg", bg: "#D8A7A1" },
  { name: "Gold Serum", slug: "gold-serum", img: "/images/hand-jar.jpg", bg: "#E8CFC3" },
  { name: "Face Mist & Toner", slug: "cucumber-aloe-vera-face-mist", img: "/images/macro-skin.jpg", bg: "#E8CFC3" },
  { name: "Face Moisturiser", slug: "face-moisturiser", img: "/images/hero-jar.jpg", bg: "#E8CFC3" },
  { name: "Collagen Face Mask", slug: "collagen-face-mask", img: "/images/skin-motion.jpg", bg: "#D8A7A1" },
];

const MEGA_CATEGORIES_COL1 = [
  { label: "All Products", href: "/shop" },
  { label: "Sun Protection", href: "/shop?category=sun-protection" },
  { label: "Face Serums", href: "/shop?category=serum" },
  { label: "Moisturiser", href: "/shop?category=moisturiser" },
  { label: "Face Wash", href: "/shop?category=face-wash" },
];

const MEGA_CATEGORIES_COL2 = [
  { label: "Face Mist & Toner", href: "/shop?category=face-mist-toner" },
  { label: "Face Mask", href: "/shop?category=face-mask" },
  { label: "Bestsellers", href: "/bestsellers" },
  { label: "Daily Routines", href: "/routines" },
];

const MEGA_CONCERNS = [
  { label: "Dullness & Glow", href: "/routines/morning-glow-routine" },
  { label: "Dryness & Barrier", href: "/routines/hydration-boost-routine" },
  { label: "Night Repair", href: "/routines/night-repair-routine" },
  { label: "Full Daily Ritual", href: "/routines/full-daily-routine" },
  { label: "Sun Protection", href: "/shop?category=sun-protection" },
  { label: "Excess Oil", href: "/shop?category=face-wash" },
];

const MEGA_INGREDIENTS = [
  { label: "24K Gold", href: "/shop/gold-serum" },
  { label: "Red Wine Extract", href: "/shop/red-wine-serum" },
  { label: "Cucumber + Aloe Vera", href: "/shop/cucumber-aloe-vera-face-mist" },
  { label: "Collagen", href: "/shop/collagen-face-mask" },
  { label: "Niacinamide", href: "/shop" },
  { label: "Hyaluronic Acid", href: "/shop" },
];

const MEGA_SKIN_TYPES = [
  { label: "Oily", href: "/skin-type?type=Oily%20Skin" },
  { label: "Dry", href: "/skin-type?type=Dry%20Skin" },
  { label: "Combination", href: "/skin-type?type=Combination%20Skin" },
  { label: "Sensitive", href: "/skin-type?type=Sensitive%20Skin" },
  { label: "Normal", href: "/skin-type?type=Normal%20Skin" },
  { label: "All Skin Types", href: "/skin-type?type=All%20Skin%20Types" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [mounted, setMounted] = useState(false);
  const rawTotalItems = useCartStore((s) => s.totalItems());
  const rawWishlistCount = useWishlistStore((s) => s.items.length);
  const totalItems = mounted ? rawTotalItems : 0;
  const wishlistCount = mounted ? rawWishlistCount : 0;
  const sale = useSaleStore((s) => s.sale);
  const openCart = useCartStore((s) => s.openCart);
  const recentSearches = useSearchStore((s) => s.recentSearches);
  const addSearch = useSearchStore((s) => s.addSearch);
  const showSaleLink = mounted && sale.isActive;

  useEffect(() => {
    setMounted(true);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      if (mounted && recentSearches.length > 0) {
        const recentTokens = recentSearches.map((s) => s.toLowerCase());
        const matched = PRODUCTS.filter((p) => {
          const hay = `${p.name} ${p.shortDescription} ${p.category} ${p.ingredients} ${p.skinTypes.join(" ")}`.toLowerCase();
          return recentTokens.some((t) => hay.includes(t));
        });
        if (matched.length > 0) return matched.slice(0, 4);
      }
      return PRODUCTS.slice(0, 4);
    }
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.ingredients.toLowerCase().includes(q) ||
        p.skinTypes.some((st) => st.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [searchQuery, mounted, recentSearches]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) addSearch(q);
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setShopMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const useLightText = isHome && !scrolled && !shopMenuOpen && !searchOpen;

  return (
    <header
      onMouseLeave={() => setShopMenuOpen(false)}
      className={cn(
        "z-50 transition-all duration-300",
        isHome ? "fixed top-0 left-0 right-0" : "sticky top-0",
        shopMenuOpen || searchOpen
          ? "bg-[#F8F1E7] shadow-sm"
          : scrolled
            ? "bg-[#F8F1E7]/90 backdrop-blur-md"
            : "bg-transparent"
      )}
    >
      <nav className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center h-16 lg:h-20 gap-6 lg:gap-10">
          {/* Left: Mobile Menu Toggle + Desktop Text Links */}
          <div className="flex items-center justify-start">
            <button
              onClick={() => setIsOpen(!isOpen)}
              suppressHydrationWarning
              className={cn(
                "lg:hidden p-2 -ml-2 transition-colors",
                useLightText ? "text-white/90 hover:text-white" : "text-brown hover:text-brown-light"
              )}
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="w-5 h-5 stroke-[1.5]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[1.5]" />
              )}
            </button>

            <div className="hidden lg:flex items-center justify-between w-full pr-4 xl:pr-8">
              {LEFT_LINKS.map((link) => {
                const isActive = pathname.startsWith(link.href);
                const isShop = link.href === "/shop";

                return (
                  <div
                    key={link.href}
                    onMouseEnter={() => setShopMenuOpen(isShop)}
                    className="relative flex items-center"
                  >
                    <Link
                      href={link.href}
                      onClick={() => setShopMenuOpen(false)}
                      className={cn(
                        "inline-flex items-center gap-1 text-[13px] uppercase tracking-[0.12em] transition-colors whitespace-nowrap py-2",
                        isShop && shopMenuOpen
                          ? "text-copper-deep font-medium"
                          : useLightText
                            ? isActive
                              ? "text-white font-medium"
                              : "text-white/90 hover:text-white"
                            : isActive
                              ? "text-brown font-medium"
                              : "text-brown/80 hover:text-brown"
                      )}
                    >
                      {link.label}
                      {isShop && (
                        <ChevronDown
                          className={cn(
                            "w-3.5 h-3.5 transition-transform duration-200",
                            shopMenuOpen && "rotate-180"
                          )}
                        />
                      )}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center: Brand Logo (Dead-Center) */}
          <div
            className="flex items-center justify-center"
            onMouseEnter={() => setShopMenuOpen(false)}
          >
            <Link href="/" className="flex items-center justify-center group shrink-0">
              <Image
                src="/images/turtle-logo.png"
                alt="Turtle Skincare"
                width={140}
                height={56}
                priority
                className="h-9 sm:h-11 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Right: Text Links + Minimal Utility Icons */}
          <div
            className="flex items-center justify-end lg:justify-between w-full lg:pl-2 xl:pl-6 gap-4 xl:gap-6"
            onMouseEnter={() => setShopMenuOpen(false)}
          >
            <div
              className={cn(
                "hidden lg:flex items-center justify-between flex-1",
                showSaleLink ? "gap-3 xl:gap-5" : "gap-5 xl:gap-8"
              )}
            >
              {RIGHT_LINKS.map((link) => {
                const isActive = pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "uppercase transition-colors whitespace-nowrap",
                      showSaleLink
                        ? "text-[12px] xl:text-[13px] tracking-[0.08em] xl:tracking-[0.11em]"
                        : "text-[13px] tracking-[0.12em]",
                      useLightText
                        ? isActive
                          ? "text-white font-medium"
                          : "text-white/90 hover:text-white"
                        : isActive
                          ? "text-brown font-medium"
                          : "text-brown/80 hover:text-brown"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {showSaleLink && (
                <Link
                  href="/sale"
                  className={cn(
                    "text-[12px] xl:text-[13px] uppercase tracking-[0.08em] xl:tracking-[0.11em] transition-colors whitespace-nowrap font-semibold",
                    pathname.startsWith("/sale")
                      ? useLightText
                        ? "text-[#F5C542]"
                        : "text-[#B57B14]"
                      : useLightText
                        ? "text-[#F5C542] hover:text-white"
                        : "text-[#B57B14] hover:text-brown"
                  )}
                >
                  Sale
                </Link>
              )}
            </div>

            <div className="flex items-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen(false);
                  setSearchOpen((prev) => !prev);
                }}
                suppressHydrationWarning
                className={cn(
                  "p-1 transition-colors cursor-pointer",
                  useLightText ? "text-white/90 hover:text-white" : "text-brown/80 hover:text-brown"
                )}
                aria-label="Search products"
              >
                {searchOpen ? (
                  <X className="w-[19px] h-[19px] stroke-[1.5]" />
                ) : (
                  <Search className="w-[19px] h-[19px] stroke-[1.5]" />
                )}
              </button>
              <Link
                href="/wishlist"
                className={cn(
                  "p-1 transition-colors relative hidden sm:flex",
                  useLightText ? "text-white/90 hover:text-white" : "text-brown/80 hover:text-brown"
                )}
                aria-label="Wishlist"
              >
                <Heart className="w-[19px] h-[19px] stroke-[1.5]" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-copper-deep text-ivory text-[9px] font-semibold rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href="/account"
                className={cn(
                  "p-1 transition-colors hidden sm:flex",
                  useLightText ? "text-white/90 hover:text-white" : "text-brown/80 hover:text-brown"
                )}
                aria-label="Account"
              >
                <User className="w-[19px] h-[19px] stroke-[1.5]" />
              </Link>
              <button
                onClick={openCart}
                suppressHydrationWarning
                className={cn(
                  "p-1 transition-colors relative cursor-pointer",
                  useLightText ? "text-white/90 hover:text-white" : "text-brown/80 hover:text-brown"
                )}
                aria-label="Bag"
              >
                <ShoppingBag className="w-[19px] h-[19px] stroke-[1.5]" />
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1.5 w-4 h-4 bg-coral text-ivory text-[9px] font-semibold rounded-full flex items-center justify-center"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Dot & Key Style Full-Width Shop Mega Menu */}
      <AnimatePresence>
        {shopMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[#F8F1E7] border-t border-brown/10 shadow-[0_24px_48px_rgba(51,39,34,0.12)]"
          >
            <div className="max-w-[1320px] mx-auto px-8 lg:px-12 py-7">
              {/* Top Picks Strip */}
              <div className="flex items-center gap-6 pb-6 border-b border-brown/10">
                <span className="text-base font-medium text-copper-deep shrink-0 w-24">
                  Top Picks
                </span>
                <div className="grid grid-cols-6 gap-5 flex-1">
                  {TOP_PICKS.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/shop/${item.slug}`}
                      onClick={() => setShopMenuOpen(false)}
                      className="group flex flex-col items-center text-center gap-2.5"
                    >
                      <div
                        className="relative w-16 h-16 rounded-full overflow-hidden border border-brown/10 transition-transform duration-300 group-hover:scale-105"
                        style={{ backgroundColor: item.bg }}
                      >
                        <Image
                          src={item.img}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-sm text-brown group-hover:text-copper-deep transition-colors leading-tight">
                        {item.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 4-Column Directory */}
              <div className="grid grid-cols-12 gap-6 pt-6">
                {/* Categories (2 sub-columns) */}
                <div className="col-span-4 pr-6 border-r border-brown/10">
                  <h4 className="text-base font-semibold text-brown mb-4">
                    Categories
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                    <div className="space-y-2.5">
                      {MEGA_CATEGORIES_COL1.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setShopMenuOpen(false)}
                          className="block text-[15px] text-brown-light hover:text-brown transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                    <div className="space-y-2.5">
                      {MEGA_CATEGORIES_COL2.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setShopMenuOpen(false)}
                          className="block text-[15px] text-brown-light hover:text-brown transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Skin Concern */}
                <div className="col-span-3 pr-6 border-r border-brown/10">
                  <h4 className="text-base font-semibold text-brown mb-4">
                    Skin Concern
                  </h4>
                  <div className="space-y-2.5">
                    {MEGA_CONCERNS.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setShopMenuOpen(false)}
                        className="block text-[15px] text-brown-light hover:text-brown transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Ingredients */}
                <div className="col-span-3 pr-6 border-r border-brown/10">
                  <h4 className="text-base font-semibold text-brown mb-4">
                    Ingredients
                  </h4>
                  <div className="space-y-2.5">
                    {MEGA_INGREDIENTS.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setShopMenuOpen(false)}
                        className="block text-[15px] text-brown-light hover:text-brown transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Skin Type + Shop All CTA */}
                <div className="col-span-2 flex flex-col justify-between">
                  <div>
                    <h4 className="text-base font-semibold text-brown mb-4">
                      Skin Type
                    </h4>
                    <div className="space-y-2.5">
                      {MEGA_SKIN_TYPES.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setShopMenuOpen(false)}
                          className="block text-[15px] text-brown-light hover:text-brown transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <Link
                      href="/shop"
                      onClick={() => setShopMenuOpen(false)}
                      className="inline-flex items-center gap-1.5 bg-brown text-ivory text-sm font-medium px-6 py-3 rounded-full hover:bg-[#332722] transition-colors"
                    >
                      Shop All
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Search Dropdown Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 top-full bg-[#F8F1E7] border-t border-brown/10 shadow-[0_24px_48px_rgba(58,46,39,0.12)]"
          >
            <div className="max-w-4xl mx-auto px-5 sm:px-8 py-6">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-3">
                <Search className="w-4 h-4 text-muted absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sunscreen, serum, moisturiser, aloe..."
                  className="w-full pl-11 pr-24 py-3 rounded-full bg-[#E8CFC3] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-brown text-ivory text-xs uppercase tracking-[0.12em] px-4 py-2 rounded-full hover:bg-[#332722] transition-colors cursor-pointer"
                >
                  Search
                </button>
              </form>

              <div className="mt-5">
                {mounted && !searchQuery.trim() && recentSearches.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted">
                      Recent:
                    </span>
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3 py-1 rounded-full bg-[#E8CFC3]/80 border border-brown/15 text-[11px] text-brown hover:border-copper-deep transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-[11px] uppercase tracking-[0.16em] text-muted mb-3">
                  {searchQuery.trim()
                    ? `Results (${searchResults.length})`
                    : mounted && recentSearches.length > 0
                      ? "Recommended Based on Your Searches"
                      : "Popular Searches"}
                </p>
                {searchResults.length === 0 ? (
                  <p className="text-sm text-brown-light py-3">
                    No products found for &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/shop/${item.slug}`}
                        onClick={() => {
                          if (searchQuery.trim()) addSearch(searchQuery.trim());
                          setSearchOpen(false);
                        }}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#E8CFC3]/70 hover:bg-[#E8CFC3] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-brown truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-brown-light truncate">
                            {item.shortDescription}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-brown shrink-0">
                          {formatPrice(item.variants[0].sellingPrice)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-porcelain/95 backdrop-blur-xl"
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
              {showSaleLink && (
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: NAV_LINKS.length * 0.04 }}
                >
                  <Link
                    href="/sale"
                    onClick={() => setIsOpen(false)}
                    className="block py-3 px-4 font-serif text-2xl text-copper-deep hover:bg-alabaster rounded-2xl transition-colors"
                  >
                    {sale.saleName || "Sale"}
                  </Link>
                </motion.div>
              )}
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
