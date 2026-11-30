"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, ArrowRight, Copy, Check } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useSaleStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export function SalePopup() {
  const sale = useSaleStore((s) => s.sale);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!sale.isActive || !sale.showPopup) {
      setOpen(false);
      return;
    }
    if (pathname === "/admin" || pathname === "/sale") {
      setOpen(false);
      return;
    }
    if (typeof window !== "undefined" && sessionStorage.getItem("turtle_sale_popup_dismissed") === "1") {
      return;
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 2700);

    return () => clearTimeout(timer);
  }, [sale.isActive, sale.showPopup, pathname]);

  const handleClose = () => {
    setOpen(false);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("turtle_sale_popup_dismissed", "1");
    }
  };

  const handleCopy = () => {
    if (!sale.couponCode) return;
    navigator.clipboard?.writeText(sale.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const featuredOffers = PRODUCTS.filter((p) => sale.productIds.includes(p.id)).slice(0, 3);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9000] bg-[#2B211C]/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-[#FAF7F2] border border-brown/15 shadow-[0_32px_80px_rgba(43,33,28,0.28)] p-7 sm:p-9 text-brown overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close sale popup"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#EFE3CE]/70 hover:bg-[#E0D1B8] flex items-center justify-center text-brown transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE3CE] text-[10px] font-mono uppercase tracking-[0.2em] text-brown mb-4">
              <Sparkles className="w-3 h-3 text-copper-deep" />
              {sale.badgeText || "LIMITED TIME OFFER"}
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-light text-brown leading-[1.08] mb-2">
              {sale.saleName}
            </h2>
            <p className="text-lg font-medium text-copper-deep mb-3">
              {sale.discountText}
            </p>
            <p className="text-sm text-brown-light leading-relaxed mb-5">
              {sale.description}
            </p>

            {/* Offer Products Preview */}
            {featuredOffers.length > 0 && (
              <div className="space-y-2 mb-5">
                {featuredOffers.map((p) => (
                  <Link
                    key={p.id}
                    href={`/shop/${p.slug}`}
                    onClick={handleClose}
                    className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#F6F0E6] border border-brown/10 hover:border-copper-deep transition-colors"
                  >
                    <span className="text-xs font-medium text-brown">{p.name}</span>
                    <span className="text-xs font-semibold text-copper-deep">
                      {formatPrice(p.variants[0].sellingPrice)}
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {/* Coupon + CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {sale.couponCode && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#EFE3CE] border border-brown/15 text-xs font-mono text-brown hover:bg-[#E0D1B8] transition-colors cursor-pointer"
                >
                  <span>CODE: {sale.couponCode}</span>
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}

              <Link
                href="/sale"
                onClick={handleClose}
                className="btn-pill bg-brown text-ivory flex-1 py-3.5 text-xs uppercase tracking-[0.14em]"
              >
                Shop Sale Offers
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
