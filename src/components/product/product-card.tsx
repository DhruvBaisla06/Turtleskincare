"use client";

import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore } from "@/lib/store";
import type { Product } from "@/lib/constants";

const categoryVisual: Record<string, { img: string; bg: string }> = {
  "sun-protection": { img: "/images/hero-jar.jpg", bg: "#EFE2D7" },
  "face-mist-toner": { img: "/images/macro-skin.jpg", bg: "#E6DDD3" },
  serum: { img: "/images/hand-jar.jpg", bg: "#EAD3C8" },
  moisturiser: { img: "/images/hero-jar.jpg", bg: "#EDE4DB" },
  "face-mask": { img: "/images/skin-motion.jpg", bg: "#EFE2D7" },
  "face-wash": { img: "/images/macro-skin.jpg", bg: "#E6DDD3" },
};

const productImageOverride: Record<string, string> = {
  "sunscreen-spray": "/images/products/sunscreen-spray.jpg",
};

export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const variant = product.variants[0];
  const discount = calculateDiscount(variant.mrp, variant.sellingPrice);
  const visual = categoryVisual[product.category] || {
    img: "/images/hero-jar.jpg",
    bg: "#EFE2D7",
  };
  const imageSrc = productImageOverride[product.slug] ?? visual.img;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      size: variant.size,
      price: variant.sellingPrice,
      mrp: variant.mrp,
      image: product.images[0],
    });
  };

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      {/* Pure floating 2 : 2.35 rounded media — no outer border or box */}
      <div
        className="relative aspect-[2/2.35] rounded-2xl overflow-hidden"
        style={{ backgroundColor: visual.bg }}
      >
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          className="object-cover"
        />

        {/* Subtle warm studio vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-brown/15 via-transparent to-transparent pointer-events-none" />

        {/* Bottom-right crisp white "Add to Bag" hover pill (dyou.co style) */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="absolute bottom-2.5 right-2.5 bg-white text-[#140B08] rounded-[32px] px-5 py-3 text-sm sm:text-base font-normal leading-none shadow-sm opacity-0 invisible translate-y-[5px] group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 ease-out hover:bg-[#F5EFE6] cursor-pointer"
        >
          Add to Bag
        </button>
      </div>

      {/* Typography Below Image (2-row dyou.co anatomy) */}
      <div className="mt-5 px-0.5">
        {/* Row 1: Editorial Serif Title + Compact Rating */}
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-serif font-normal text-2xl sm:text-[30px] leading-[1.18] tracking-[-0.04em] text-brown lowercase line-clamp-1">
            {product.name}
          </h3>
          {product.rating > 0 && (
            <span className="inline-flex items-center gap-1 text-base sm:text-lg leading-none text-brown shrink-0">
              <span>{product.rating.toFixed(1)}</span>
              <Star className="w-3.5 h-3.5 fill-copper-deep text-copper-deep" />
            </span>
          )}
        </div>

        {/* Row 2: Uppercase Muted Subtitle + Price/MRP */}
        <div className="flex items-center justify-between gap-4 mt-3">
          <p className="text-[12px] sm:text-[13px] uppercase leading-none tracking-[-0.03em] text-muted line-clamp-1">
            {product.shortDescription}
          </p>
          <div className="flex items-center gap-2 shrink-0 text-[13px] sm:text-[14px] leading-none tracking-[-0.02em]">
            <span
              className={
                discount > 0 ? "text-coral font-medium" : "text-brown font-medium"
              }
            >
              {formatPrice(variant.sellingPrice)}
            </span>
            {discount > 0 && (
              <span className="text-muted line-through">
                {formatPrice(variant.mrp)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
