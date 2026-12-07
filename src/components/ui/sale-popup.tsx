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
  const bgColor = sale.popupBgColor || "#F8F1E7";
  const textColor = sale.popupTextColor || "#332722";
  const accentColor = sale.popupAccentColor || "#D49B27";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9000] bg-black/45 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: bgColor, color: textColor }}
            className="relative w-full max-w-lg rounded-3xl border border-black/10 shadow-2xl overflow-hidden will-change-transform max-h-[90vh] overflow-y-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close sale popup"
              style={{ backgroundColor: `${textColor}18`, color: textColor }}
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Optional Admin-Uploaded Sale Poster Image */}
            {sale.popupImage && (
              <div className="relative w-full h-44 sm:h-52 bg-black/5 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sale.popupImage}
                  alt={sale.saleName || "Sale Offer"}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div
                style={{ backgroundColor: `${accentColor}24`, color: textColor }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] mb-3"
              >
                <Sparkles className="w-3 h-3" style={{ color: accentColor }} />
                {sale.badgeText || "LIMITED TIME OFFER"}
              </div>

              <h2
                style={{ color: textColor }}
                className="font-serif text-3xl sm:text-4xl font-light leading-[1.08] mb-1.5"
              >
                {sale.saleName}
              </h2>
              <p
                style={{ color: accentColor }}
                className="text-lg font-semibold mb-2.5"
              >
                {sale.discountText}
              </p>
              <p
                style={{ color: textColor, opacity: 0.82 }}
                className="text-sm leading-relaxed mb-5"
              >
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
                      style={{
                        backgroundColor: `${textColor}0A`,
                        borderColor: `${textColor}1A`,
                        color: textColor,
                      }}
                      className="flex items-center justify-between px-4 py-2.5 rounded-2xl border hover:opacity-90 transition-opacity"
                    >
                      <span className="text-xs font-medium">{p.name}</span>
                      <span
                        style={{ color: accentColor }}
                        className="text-xs font-semibold"
                      >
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
                    style={{
                      backgroundColor: `${textColor}0F`,
                      borderColor: `${textColor}24`,
                      color: textColor,
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full border text-xs font-mono hover:opacity-85 transition-opacity cursor-pointer"
                  >
                    <span>CODE: {sale.couponCode}</span>
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}

                <Link
                  href="/sale"
                  onClick={handleClose}
                  style={{ backgroundColor: accentColor, color: "#FFFFFF" }}
                  className="btn-pill flex-1 py-3.5 text-xs uppercase tracking-[0.14em] font-semibold"
                >
                  Shop Sale Offers
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
