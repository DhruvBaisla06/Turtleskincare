"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/constants";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import { createTopDockController } from "@/shaders/animated-top-dock/topDockController";
import "@/shaders/threeui.css";

function CategoryGlyph({ category }: { category: string }) {
  switch (category) {
    case "sun-protection":
      return (
        <>
          <circle cx="8" cy="8" r="3" />
          <path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1" />
        </>
      );
    case "face-mist-toner":
      return (
        <>
          <path d="M8 2.2C5.4 5.6 4 7.8 4 10a4 4 0 0 0 8 0c0-2.2-1.4-4.4-4-7.8Z" />
        </>
      );
    case "serum":
      return (
        <>
          <path d="M8 1.9 9.5 6.5 14.1 8 9.5 9.5 8 14.1 6.5 9.5 1.9 8 6.5 6.5Z" />
        </>
      );
    case "moisturiser":
      return (
        <>
          <rect x="3.2" y="5" width="9.6" height="8.5" rx="2" />
          <path d="M5.5 5V3.2h5V5" />
        </>
      );
    case "face-mask":
      return (
        <>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M5.5 6.8h.01M10.5 6.8h.01M5.6 10.2c.8.9 1.6 1.2 2.4 1.2s1.6-.3 2.4-1.2" />
        </>
      );
    default:
      return (
        <>
          <rect x="2.25" y="2.25" width="4.5" height="4.5" rx=".8" />
          <rect x="9.25" y="2.25" width="4.5" height="4.5" rx=".8" />
          <rect x="2.25" y="9.25" width="4.5" height="4.5" rx=".8" />
          <rect x="9.25" y="9.25" width="4.5" height="4.5" rx=".8" />
        </>
      );
  }
}

function shortLabel(name: string): string {
  const clean = name.replace(/Face Wash|Face Mist|Sheet Mask/gi, "").trim();
  const words = (clean || name).split(/\s+/);
  return words.slice(0, 2).join(" ").toUpperCase();
}

export function ProductDock({
  products,
  title = "PRODUCT DOCK",
}: {
  products: readonly Product[];
  title?: string;
}) {
  const dockRef = useRef<HTMLElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const [selectedId, setSelectedId] = useState<string>(products[0]?.id ?? "");

  const itemsKey = useMemo(() => products.map((p) => p.id).join("|"), [products]);

  const activeProduct =
    products.find((p) => p.id === selectedId) ?? products[0] ?? null;

  useEffect(() => {
    if (products.length > 0 && !products.some((p) => p.id === selectedId)) {
      setSelectedId(products[0].id);
    }
  }, [products, selectedId]);

  useEffect(() => {
    const root = dockRef.current;
    if (!root || products.length === 0) return undefined;
    return createTopDockController(root, () => ({
      proximity: 122,
      spring: 0.19,
      damping: 0.7,
      widthGrowth: 17,
      heightGrowth: 16,
      drop: 3.5,
      axis: "x" as const,
      distribute: false,
      lockTrack: false,
    }));
  }, [itemsKey, products.length]);

  if (products.length === 0) return null;

  const variant = activeProduct?.variants[0];
  const discount =
    variant ? calculateDiscount(variant.mrp, variant.sellingPrice) : 0;

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] uppercase tracking-[0.22em] text-copper-deep font-medium">
          {title} · {products.length} ITEMS
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted hidden sm:inline">
          MOVE ACROSS THE DOCK TO EXPLORE
        </span>
      </div>

      {/* Sable AnimatedTopDock (scrolls horizontally if many products are added) */}
      <div className="overflow-x-auto hide-scrollbar py-4">
        <div className="flex justify-start lg:justify-center min-w-max px-1">
          <nav
            ref={dockRef}
            key={itemsKey}
            className="animated-top-dock__nav !static !transform-none"
            aria-label="Products Dock"
            data-dock-state="idle"
            data-dock-max="0.00"
          >
            {products.map((product) => {
              const isActive = activeProduct?.id === product.id;
              return (
                <button
                  key={product.id}
                  className="animated-top-dock__item animated-top-dock__link !w-auto min-w-[96px]"
                  data-dock-item
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedId(product.id)}
                  title={product.name}
                >
                  <span className="animated-top-dock__icon" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <CategoryGlyph category={product.category} />
                    </svg>
                  </span>
                  <span>{shortLabel(product.name)}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Active Product Quick-Preview Bar */}
      {activeProduct && variant && (
        <div className="mt-4 bg-ivory/75 border border-brown/10 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] uppercase tracking-[0.18em] text-copper-deep font-semibold">
                {activeProduct.category.replace(/-/g, " ")}
              </span>
              {activeProduct.isBestseller && (
                <span className="text-[9px] uppercase tracking-[0.16em] bg-brown text-ivory px-2.5 py-0.5 rounded-full">
                  Bestseller
                </span>
              )}
              {discount > 0 && (
                <span className="text-[9px] uppercase tracking-[0.16em] bg-copper text-ivory px-2.5 py-0.5 rounded-full">
                  -{discount}%
                </span>
              )}
            </div>
            <h3 className="font-serif text-2xl text-brown leading-snug">
              {activeProduct.name}
            </h3>
            <p className="text-xs text-brown-light mt-1 line-clamp-1">
              {activeProduct.shortDescription} · {variant.size}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="mr-2">
              <span className="text-lg font-semibold text-brown">
                {formatPrice(variant.sellingPrice)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-muted line-through ml-2">
                  {formatPrice(variant.mrp)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                addItem({
                  productId: activeProduct.id,
                  variantId: variant.id,
                  name: activeProduct.name,
                  size: variant.size,
                  price: variant.sellingPrice,
                  mrp: variant.mrp,
                  image: activeProduct.images[0],
                })
              }
              className="btn-pill bg-brown text-ivory text-xs px-5 py-2.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Bag
            </button>

            <Link
              href={`/shop/${activeProduct.slug}`}
              className="btn-pill border border-brown/20 text-brown text-xs px-5 py-2.5 hover:bg-alabaster"
            >
              View
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
