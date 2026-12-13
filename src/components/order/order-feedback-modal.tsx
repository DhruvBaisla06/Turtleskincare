"use client";

import { useEffect, useState } from "react";
import { Star, X, Check } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useProductAdminStore, useReviewStore, type UserOrder } from "@/lib/store";

export function OrderFeedbackModal({
  order,
  authorName,
  onClose,
  onSubmitted,
}: {
  order: UserOrder | null;
  authorName: string;
  onClose: () => void;
  onSubmitted: (orderId: string) => void;
}) {
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const addReview = useReviewStore((s) => s.addReview);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setSelectedIdx(0);
    setRating(5);
    setComment("");
    setDone(false);
  }, [order?.id]);

  if (!order) return null;

  const items = order.items && order.items.length > 0 ? order.items : [];
  const catalog = [...customProducts, ...PRODUCTS];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const chosenItem = items[selectedIdx];
    const matchedProduct = chosenItem
      ? catalog.find((p) => p.name.toLowerCase() === chosenItem.name.toLowerCase())
      : catalog[0];

    addReview({
      productId: matchedProduct?.id || "prod_1",
      author: authorName || order.customerName || "Turtle Customer",
      rating,
      comment: comment.trim(),
    });

    try {
      const prev = JSON.parse(localStorage.getItem("turtle_feedback_orders") || "[]") as string[];
      if (!prev.includes(order.id)) {
        localStorage.setItem("turtle_feedback_orders", JSON.stringify([...prev, order.id]));
      }
    } catch {
      // Ignore storage errors
    }

    setDone(true);
    onSubmitted(order.id);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-[9100] bg-black/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-porcelain border border-brown/15 shadow-2xl p-6 sm:p-7 text-brown"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close feedback"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-alabaster flex items-center justify-center text-brown hover:bg-sand cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {done ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl text-brown">Thank you for your feedback!</h3>
            <p className="text-xs text-brown-light">
              Your review for {order.id} has been saved.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-copper-deep font-semibold">
                ORDER DELIVERED · {order.id}
              </p>
              <h3 className="font-serif text-2xl text-brown mt-1">
                How was your order?
              </h3>
            </div>

            {items.length > 0 && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-muted mb-1.5">
                  Select Product
                </label>
                <select
                  value={selectedIdx}
                  onChange={(e) => setSelectedIdx(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-alabaster border border-brown/15 text-xs text-brown focus:outline-none focus:border-copper-deep"
                >
                  {items.map((it, idx) => (
                    <option key={`${it.name}-${idx}`} value={idx}>
                      {it.name} ({it.size})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-muted mb-1.5">
                Rating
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
                      className={`w-6 h-6 ${
                        star <= rating
                          ? "fill-[#E5AF28] text-[#B87D0B]"
                          : "text-brown/25"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-muted mb-1.5">
                Your Feedback *
              </label>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how the product felt on your skin..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-alabaster border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
              />
            </div>

            <button
              type="submit"
              className="btn-pill bg-brown text-ivory w-full py-3 text-xs uppercase tracking-[0.14em]"
            >
              Submit Feedback
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
