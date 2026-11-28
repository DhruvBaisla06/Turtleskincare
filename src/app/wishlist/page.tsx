"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useWishlistStore } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem } from "@/components/ui/motion";

export default function WishlistPage() {
  const wishlistIds = useWishlistStore((s) => s.items);
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <>
      <section className="bg-gradient-to-br from-pink/20 via-background to-peach/15 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimateOnScroll>
            <Heart className="w-8 h-8 text-pink-dark mx-auto mb-3 fill-pink-dark" />
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-brown mb-3">
              Your Wishlist
            </h1>
            <p className="text-muted text-sm">
              Products you&apos;ve saved for your next glow-up.
            </p>
          </AnimateOnScroll>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {savedProducts.length === 0 ? (
            <div className="text-center py-16 bg-cream rounded-3xl">
              <span className="text-6xl block mb-4">🤍</span>
              <h2 className="font-serif text-2xl font-bold text-brown mb-2">
                Nothing saved yet
              </h2>
              <p className="text-muted text-sm mb-6">
                Tap the heart icon on any product to save it here.
              </p>
              <Link href="/shop" className="btn-pill bg-brown text-white">
                Explore Shop
              </Link>
            </div>
          ) : (
            <StaggerOnScroll className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {savedProducts.map((product) => (
                <StaggerItem key={product.id}>
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerOnScroll>
          )}
        </div>
      </section>
    </>
  );
}
