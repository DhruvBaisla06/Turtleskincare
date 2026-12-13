"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ArrowRight, RotateCcw, Check, MessageSquarePlus, FileText, ExternalLink } from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import { useAuthStore, useCartStore, useProductAdminStore, type UserOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { getOrderBillingId, downloadOrderInvoice } from "@/lib/invoice";
import { AnimateOnScroll } from "@/components/ui/motion";
import { OrderFeedbackModal } from "@/components/order/order-feedback-modal";

const STATUS_BADGE: Record<string, string> = {
  Confirmed: "bg-[#EED7A1] text-[#541628] border-[#D99E1E]/40",
  Packed: "bg-[#F5C542]/30 text-[#541628] border-[#B87D0B]/40",
  Shipped: "bg-sage-light text-brown border-sage-dark/30",
  Delivered: "bg-emerald-100 text-emerald-900 border-emerald-300",
  Cancelled: "bg-rose-100 text-rose-900 border-rose-300",
};

export function OrderHistorySection() {
  const user = useAuthStore((s) => s.user);
  const orders = useAuthStore((s) => s.orders);
  const guestOrderIds = useAuthStore((s) => s.guestOrderIds);
  const customProducts = useProductAdminStore((s) => s.customProducts);
  const addItem = useCartStore((s) => s.addItem);
  const [mounted, setMounted] = useState(false);
  const [reorderedId, setReorderedId] = useState<string | null>(null);
  const [feedbackOrder, setFeedbackOrder] = useState<UserOrder | null>(null);
  const [feedbackDoneIds, setFeedbackDoneIds] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = JSON.parse(localStorage.getItem("turtle_feedback_orders") || "[]") as string[];
      if (Array.isArray(saved)) setFeedbackDoneIds(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!mounted) return null;

  const customerOrders = orders.filter((o) => {
    if (user?.email) {
      return o.userEmail?.toLowerCase() === user.email.toLowerCase();
    }
    return guestOrderIds?.includes(o.id);
  });

  if (customerOrders.length === 0) return null;

  const handleReorder = (order: UserOrder) => {
    if (!order.items || order.items.length === 0) return;
    const catalog = [...customProducts, ...PRODUCTS];
    for (const item of order.items) {
      const matched = catalog.find(
        (p) => p.name.toLowerCase() === item.name.toLowerCase()
      );
      if (matched) {
        const v =
          matched.variants.find((vr) => vr.size === item.size) ||
          matched.variants[0];
        for (let q = 0; q < (item.quantity || 1); q++) {
          addItem({
            productId: matched.id,
            variantId: v.id,
            name: matched.name,
            size: v.size,
            price: v.sellingPrice,
            mrp: v.mrp,
            image: matched.images[0] || "/images/hero-jar.jpg",
          });
        }
      }
    }
    setReorderedId(order.id);
    setTimeout(() => setReorderedId(null), 2000);
  };

  return (
    <section className="py-14 sm:py-20 bg-alabaster/70 border-b border-brown/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <AnimateOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep font-semibold mb-2">
              <Package className="w-3.5 h-3.5" />
              {user?.name ? `${user.name.toUpperCase()} · YOUR ORDERS` : "YOUR RECENT ORDERS"}
            </p>
            <h2 className="font-serif font-light uppercase text-3xl sm:text-4xl text-brown tracking-tight">
              YOUR ORDER HISTORY.
            </h2>
          </div>

          <Link
            href="/account"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-brown font-medium hover:text-copper-deep transition-colors group"
          >
            View All in Account
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </AnimateOnScroll>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {customerOrders.slice(0, 3).map((order) => {
            const badgeStyle =
              STATUS_BADGE[order.status] ||
              "bg-sand text-brown border-brown/15";
            const isReordered = reorderedId === order.id;

            return (
              <div
                key={order.id}
                className="bg-porcelain rounded-3xl p-5 sm:p-6 border border-brown/12 shadow-[0_10px_28px_rgba(84,22,40,0.05)] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-brown">
                        {order.id}
                      </p>
                      <p className="font-mono text-[10px] text-copper-deep mt-0.5">
                        Bill: {getOrderBillingId(order)}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">
                        Ordered on {order.date}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-[0.12em] font-semibold ${badgeStyle}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Ordered Items */}
                  <div className="space-y-2 py-3 border-y border-brown/10">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item, idx) => (
                        <div
                          key={`${order.id}-item-${idx}`}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-brown truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-muted">
                              {item.size} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-mono text-xs text-copper-deep shrink-0">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-brown-light">
                        {order.itemsCount} item{order.itemsCount > 1 ? "s" : ""} ordered
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer: Total + Reorder / Feedback */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted">
                      Total Paid {order.paymentMethod === "cod" ? "(COD)" : "(Online)"}
                    </p>
                    <p className="text-base font-semibold text-brown">
                      {formatPrice(order.total)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadOrderInvoice(order)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-alabaster border border-brown/15 text-brown text-[11px] font-medium hover:border-copper-deep cursor-pointer"
                    >
                      <FileText className="w-3 h-3" />
                      Invoice
                    </button>

                    {order.trackingUrl && (
                      <a
                        href={order.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-sage-light border border-sage-dark/25 text-brown text-[11px] font-medium hover:opacity-90"
                      >
                        Track Live <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {order.status === "Delivered" && (
                      feedbackDoneIds.includes(order.id) ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono uppercase tracking-[0.1em]">
                          <Check className="w-3 h-3" /> Feedback Sent
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setFeedbackOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sand border border-brown/20 text-brown text-[11px] uppercase tracking-[0.1em] font-medium hover:border-copper-deep transition-colors cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          Give Feedback
                        </button>
                      )
                    )}

                    {order.items && order.items.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brown text-ivory text-[11px] uppercase tracking-[0.12em] font-medium hover:bg-copper-deep transition-colors cursor-pointer"
                      >
                        {isReordered ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" /> Reorder
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <OrderFeedbackModal
        order={feedbackOrder}
        authorName={user?.name || ""}
        onClose={() => setFeedbackOrder(null)}
        onSubmitted={(id) =>
          setFeedbackDoneIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
      />
    </section>
  );
}
