"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Heart,
  ShoppingBag,
  Zap,
  ChevronRight,
  Minus,
  Plus,
  Check,
  Truck,
  RotateCcw,
  Shield,
} from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { useCartStore, useWishlistStore, useReviewStore, useProductAdminStore } from "@/lib/store";
import { ProductCard } from "@/components/product/product-card";
import { AnimateOnScroll, fadeUp, fadeLeft, fadeRight } from "@/components/ui/motion";
import { motion } from "framer-motion";

// Product emoji based on category
const categoryEmoji: Record<string, string> = {
  "sun-protection": "☀️",
  "face-mist-toner": "💧",
  serum: "✨",
  moisturiser: "🧴",
  "face-mask": "🎭",
  "face-wash": "🫧",
};

const categoryBg: Record<string, string> = {
  "sun-protection": "from-gold/30 to-peach/20",
  "face-mist-toner": "from-sky/30 to-mint/20",
  serum: "from-lavender/30 to-pink/20",
  moisturiser: "from-mint/30 to-sage-light/20",
  "face-mask": "from-pink/30 to-lavender-light/20",
  "face-wash": "from-peach/30 to-gold/20",
};

function ProductDetailContent() {
  const params = useParams();
  const slug = params.slug as string;
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const overrides = useProductAdminStore((s) => s.overrides);
  const [mounted, setMounted] = useState(false);
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const product = [...customProducts, ...PRODUCTS].find((p) => p.slug === slug);

  const [selectedVariant, setSelectedVariant] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWish = useWishlistStore((s) => s.toggle);
  const hasWish = useWishlistStore((s) => s.has(product?.id ?? ""));

  if (!product) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
        <div>
          <span className="text-6xl mb-4 block">🐢</span>
          <h1 className="font-serif text-2xl font-bold text-brown mb-2">
            Product not found
          </h1>
          <p className="text-muted mb-6">This product might have wandered off.</p>
          <Link href="/shop" className="btn-pill bg-sage text-brown">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const variant = product.variants[selectedVariant];
  const discount = calculateDiscount(variant.mrp, variant.sellingPrice);
  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        size: variant.size,
        price: variant.sellingPrice,
        mrp: variant.mrp,
        image: product.images[0],
      });
    }
  };

  return (
    <>
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="hover:text-brown transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/shop" className="hover:text-brown transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-brown font-medium">{product.name}</span>
        </nav>
      </div>

      {/* Product section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Images / Video Gallery */}
          <AnimateOnScroll variants={fadeLeft}>
            {(() => {
              const ov = mounted ? overrides[product.id] : undefined;
              const defaultImg =
                product.id.startsWith("prod_custom_") && product.images[0]
                  ? product.images[0]
                  : product.slug === "sunscreen-spray"
                    ? "/images/products/sunscreen-spray.jpg"
                    : "/images/hero-jar.jpg";
              const gallery =
                ov?.galleryImages && ov.galleryImages.filter(Boolean).length > 0
                  ? ov.galleryImages.filter(Boolean)
                  : product.id.startsWith("prod_custom_") && product.images.length > 0
                    ? [...product.images]
                    : [ov?.image || defaultImg];
              const mediaType =
                ov?.mediaType ??
                (("mediaType" in product ? product.mediaType : undefined) || "image");
              const videoUrl =
                ov?.videoUrl ??
                (("videoUrl" in product ? product.videoUrl : undefined) || "");

              const mediaItems: Array<{ type: "video" | "image"; src: string }> = [
                ...(mediaType === "video" && videoUrl
                  ? [{ type: "video" as const, src: videoUrl }]
                  : []),
                ...gallery.map((src) => ({ type: "image" as const, src })),
              ];
              const currentMedia = mediaItems[selectedMediaIdx] || mediaItems[0];

              return (
                <div className="sticky top-24 space-y-4">
                  <div className="aspect-square rounded-[2.5rem] bg-[#E8CFC3]/45 border border-brown/10 flex items-center justify-center relative overflow-hidden">
                    {currentMedia?.type === "video" ? (
                      <video
                        src={currentMedia.src}
                        autoPlay
                        loop
                        muted
                        playsInline
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src={currentMedia?.src || defaultImg}
                        alt={ov?.name || product.name}
                        fill
                        unoptimized={
                          (currentMedia?.src || "").startsWith("data:") ||
                          (currentMedia?.src || "").startsWith("http")
                        }
                        className="object-cover"
                      />
                    )}

                    {/* Badges */}
                    <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
                      {product.isBestseller && (
                        <span className="bg-peach-dark text-white text-xs font-bold px-3 py-1.5 rounded-full">
                          BESTSELLER
                        </span>
                      )}
                      {discount > 0 && (
                        <span className="bg-sage-dark text-white text-xs font-bold px-3 py-1.5 rounded-full">
                          {discount}% OFF
                        </span>
                      )}
                    </div>

                    {/* Wishlist */}
                    <button
                      onClick={() => toggleWish(product.id)}
                      className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-all cursor-pointer"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          hasWish ? "fill-pink-dark text-pink-dark" : "text-brown"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Up to 5-Photo + Video Thumbnails */}
                  {mediaItems.length > 1 && (
                    <div className="flex items-center gap-3 overflow-x-auto pb-1">
                      {mediaItems.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedMediaIdx(idx)}
                          className={`relative w-16 h-16 rounded-2xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                            selectedMediaIdx === idx
                              ? "border-brown scale-105"
                              : "border-brown/15 opacity-75 hover:opacity-100"
                          }`}
                        >
                          {item.type === "video" ? (
                            <div className="w-full h-full bg-brown text-ivory flex items-center justify-center text-[10px] font-mono uppercase">
                              VIDEO
                            </div>
                          ) : (
                            <img
                              src={item.src}
                              alt={`Thumbnail ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </AnimateOnScroll>

          {/* Details */}
          <AnimateOnScroll variants={fadeRight}>
            <div className="py-4">
              <p className="text-xs uppercase tracking-widest text-sage-dark font-medium mb-2">
                {product.category.replace(/-/g, " ")}
              </p>

              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown mb-3">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-5">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? "fill-gold text-gold"
                          : "text-border-soft"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-brown">
                  {product.rating}
                </span>
                <span className="text-sm text-muted">
                  ({product.reviewCount} reviews)
                </span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-bold text-brown">
                  {formatPrice(variant.sellingPrice)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-muted line-through">
                      {formatPrice(variant.mrp)}
                    </span>
                    <span className="text-sm font-bold text-peach-dark bg-peach/20 px-2.5 py-1 rounded-full">
                      Save {discount}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-brown-light leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Variant selector */}
              {product.variants.length > 1 && (
                <div className="mb-6">
                  <p className="text-sm font-semibold text-brown mb-3">
                    Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v, i) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          setSelectedVariant(i);
                          setQuantity(1);
                        }}
                        className={`px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
                          selectedVariant === i
                            ? "bg-sage text-brown border-sage-dark"
                            : "bg-white text-muted border-border-soft hover:border-sage"
                        }`}
                      >
                        {v.size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-brown mb-3">
                  Quantity
                </p>
                <div className="inline-flex items-center bg-cream rounded-full border border-border-soft">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 hover:bg-sage-light/40 rounded-full transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-3 hover:bg-sage-light/40 rounded-full transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {variant.stock <= 10 && (
                  <p className="text-xs text-peach-dark font-medium mt-2">
                    Only {variant.stock} left in stock!
                  </p>
                )}
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <button
                  onClick={handleAddToCart}
                  className="btn-pill bg-brown text-white text-base flex-1 py-4"
                >
                  <ShoppingBag className="w-5 h-5" />
                  Add to Cart
                </button>
                <button
                  onClick={handleAddToCart}
                  className="btn-pill bg-sage text-brown text-base flex-1 py-4"
                >
                  <Zap className="w-5 h-5" />
                  Buy Now
                </button>
              </div>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3 mb-8">
                {[
                  { icon: Truck, text: "Free Shipping 599+" },
                  { icon: RotateCcw, text: "Easy Returns" },
                  { icon: Shield, text: "Secure Payment" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-cream text-center"
                  >
                    <Icon className="w-4 h-4 text-sage-dark" />
                    <span className="text-[10px] font-medium text-brown">
                      {text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Product info accordion */}
              <div className="space-y-4">
                {[
                  {
                    title: "Benefits",
                    content: (
                      <div className="flex flex-wrap gap-2">
                        {product.benefits.map((b) => (
                          <span
                            key={b}
                            className="inline-flex items-center gap-1 bg-sage-light/30 text-brown text-xs font-medium px-3 py-1.5 rounded-full"
                          >
                            <Check className="w-3 h-3 text-sage-dark" />
                            {b}
                          </span>
                        ))}
                      </div>
                    ),
                  },
                  {
                    title: "Ingredients",
                    content: (
                      <p className="text-sm text-muted leading-relaxed">
                        {product.ingredients}
                      </p>
                    ),
                  },
                  {
                    title: "Suitable for",
                    content: (
                      <div className="flex flex-wrap gap-2">
                        {product.skinTypes.map((s) => (
                          <span
                            key={s}
                            className="bg-lavender-light/50 text-brown text-xs font-medium px-3 py-1.5 rounded-full"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ),
                  },
                  {
                    title: "How to Use",
                    content: (
                      <p className="text-sm text-muted leading-relaxed">
                        {product.usage}
                      </p>
                    ),
                  },
                ].map((section) => (
                  <div
                    key={section.title}
                    className="bg-cream rounded-2xl p-5"
                  >
                    <h3 className="font-semibold text-brown text-sm mb-3">
                      {section.title}
                    </h3>
                    {section.content}
                  </div>
                ))}
              </div>
            </div>
          </AnimateOnScroll>
        </div>

        {/* Reviews */}
        <ProductReviewsSection
          productId={product.id}
          productName={product.name}
          baseRating={product.rating}
          baseCount={product.reviewCount}
        />

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-20">
            <AnimateOnScroll>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-brown mb-8">
                You might also love 💚
              </h2>
            </AnimateOnScroll>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function ProductReviewsSection({
  productId,
  productName,
  baseRating,
  baseCount,
}: {
  productId: string;
  productName: string;
  baseRating: number;
  baseCount: number;
}) {
  const allReviews = useReviewStore((s) => s.reviews);
  const addReview = useReviewStore((s) => s.addReview);
  const userReviews = allReviews.filter((r) => r.productId === productId);

  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const defaultReviews = [
    {
      id: "seed_1",
      author: "Ananya S.",
      rating: 5,
      date: "12 Nov 2026",
      comment: `Super gentle and effective! ${productName} absorbed quickly without feeling sticky.`,
    },
    {
      id: "seed_2",
      author: "Riya M.",
      rating: 4,
      date: "04 Nov 2026",
      comment: "Really love the minimal feel and subtle glow it leaves on my skin.",
    },
  ];

  const displayedReviews = [...userReviews, ...defaultReviews];
  const totalCount = baseCount + userReviews.length;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = author.trim();
    if (!/^[a-zA-Z\s]{2,}$/.test(cleanName)) {
      setError("Please enter a valid name (letters only).");
      return;
    }
    if (comment.trim().length < 5) {
      setError("Please write at least 5 characters in your review.");
      return;
    }
    addReview({
      productId,
      author: cleanName,
      rating,
      comment: comment.trim(),
    });
    setAuthor("");
    setComment("");
    setRating(5);
    setError("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="mt-20 pt-14 border-t border-brown/12">
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
              VERIFIED EXPERIENCES
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-brown mb-2">
              Customer Reviews
            </h2>
            <div className="flex items-center gap-2 text-sm text-brown-light">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(baseRating)
                        ? "fill-copper-deep text-copper-deep"
                        : "text-brown/20"
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-brown">{baseRating.toFixed(1)}</span>
              <span>· {totalCount} reviews</span>
            </div>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="bg-[#E8CFC3] border border-brown/12 rounded-3xl p-6 space-y-4"
          >
            <h3 className="font-serif text-xl text-brown">Write a Review</h3>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                Your Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? "fill-copper-deep text-copper-deep"
                          : "text-brown/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <input
                type="text"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value.replace(/[^a-zA-Z\s]/g, ""));
                  if (error) setError("");
                }}
                placeholder="Your Name *"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
              />
            </div>

            <div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (error) setError("");
                }}
                placeholder={`Share your thoughts on ${productName}...`}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
              />
            </div>

            {error && <p className="text-xs text-coral">{error}</p>}
            {submitted && (
              <p className="text-xs text-copper-deep font-medium">
                Thank you! Your review has been added.
              </p>
            )}

            <button
              type="submit"
              className="btn-pill bg-brown text-ivory w-full py-3 text-xs uppercase tracking-[0.14em]"
            >
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#E8CFC3]/80 border border-brown/10 rounded-3xl p-6"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-brown">{rev.author}</span>
                  <span className="text-[10px] font-mono uppercase tracking-[0.12em] bg-[#E8CFC3] text-brown px-2.5 py-0.5 rounded-full">
                    Verified
                  </span>
                </div>
                <span className="text-xs text-muted">{rev.date}</span>
              </div>
              <div className="flex items-center gap-0.5 mb-3">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-3.5 h-3.5 ${
                      s <= rev.rating
                        ? "fill-copper-deep text-copper-deep"
                        : "text-brown/20"
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-brown-light leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-muted">Loading...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
