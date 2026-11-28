"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import Link from "next/link";

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal, totalItems } =
    useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border-soft">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-brown" />
                <h2 className="font-serif text-xl font-bold text-brown">
                  Your Cart
                </h2>
                <span className="bg-sage text-brown text-xs font-bold px-2.5 py-0.5 rounded-full">
                  {totalItems()}
                </span>
              </div>
              <button
                onClick={closeCart}
                className="p-2 hover:bg-sage-light/40 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <span className="text-6xl mb-4">🐢</span>
                  <h3 className="font-serif text-lg font-bold text-brown mb-2">
                    Your cart is empty
                  </h3>
                  <p className="text-muted text-sm mb-6">
                    Time to treat your skin to something special!
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="btn-pill bg-sage text-brown"
                  >
                    Browse Products
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <motion.div
                      key={item.variantId}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex gap-4 p-3 bg-cream rounded-2xl"
                    >
                      {/* Image placeholder */}
                      <div className="w-20 h-20 rounded-xl bg-sage-light/40 flex items-center justify-center shrink-0">
                        <span className="text-2xl">🧴</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-brown truncate">
                          {item.name}
                        </h4>
                        <p className="text-xs text-muted mt-0.5">{item.size}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-bold text-brown">
                            {formatPrice(item.price)}
                          </span>
                          {item.mrp > item.price && (
                            <>
                              <span className="text-xs text-muted line-through">
                                {formatPrice(item.mrp)}
                              </span>
                              <span className="text-xs font-bold text-peach-dark">
                                {calculateDiscount(item.mrp, item.price)}% off
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center bg-white rounded-full border border-border-soft">
                            <button
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity - 1)
                              }
                              className="p-1.5 hover:bg-sage-light/40 rounded-full transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-medium w-6 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.variantId, item.quantity + 1)
                              }
                              className="p-1.5 hover:bg-sage-light/40 rounded-full transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.variantId)}
                            className="text-xs text-muted hover:text-peach-dark transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border-soft px-6 py-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted">Subtotal</span>
                  <span className="text-lg font-bold text-brown">
                    {formatPrice(subtotal())}
                  </span>
                </div>
                <p className="text-xs text-muted">
                  Shipping calculated at checkout
                </p>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-pill bg-brown text-white w-full text-center"
                >
                  Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
