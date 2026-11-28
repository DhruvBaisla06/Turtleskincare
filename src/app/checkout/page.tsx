"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Truck, CreditCard, Banknote, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/motion";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCartStore();
  const [coupon, setCoupon] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const sub = subtotal();
  const discount = discountApplied ? Math.round(sub * 0.1) : 0;
  const shipping = sub >= 59900 || sub === 0 ? 0 : 4900;
  const total = sub - discount + shipping;

  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === "TURTLE10") {
      setDiscountApplied(true);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    clearCart();
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <AnimateOnScroll className="max-w-md w-full bg-white rounded-3xl p-10 text-center border border-sage-light shadow-sm">
          <CheckCircle2 className="w-16 h-16 text-sage-dark mx-auto mb-4" />
          <h1 className="font-serif text-3xl font-bold text-brown mb-2">
            Order Confirmed! 🐢
          </h1>
          <p className="text-muted text-sm mb-6">
            Yay! Your Turtle skincare goodies are being packed with love.
            We&apos;ve sent your order details to {form.email || "your email"}.
          </p>
          <div className="bg-cream rounded-2xl p-4 text-xs text-brown-light mb-6">
            Order ID: <strong className="text-brown">#TRT-{Math.floor(100000 + Math.random() * 900000)}</strong>
          </div>
          <Link href="/shop" className="btn-pill bg-brown text-white w-full">
            Continue Shopping
          </Link>
        </AnimateOnScroll>
      </div>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brown mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown mb-8">
          Checkout ✨
        </h1>

        {items.length === 0 ? (
          <div className="bg-cream rounded-3xl p-12 text-center">
            <span className="text-6xl block mb-4">🛒</span>
            <h2 className="font-serif text-2xl font-bold text-brown mb-2">
              Your cart is empty
            </h2>
            <p className="text-muted text-sm mb-6">
              Add some skincare favorites before checking out.
            </p>
            <Link href="/shop" className="btn-pill bg-brown text-white">
              Browse Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-[1fr_400px] gap-10">
            {/* Left: Shipping & Payment */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-soft">
                <h2 className="font-serif text-xl font-bold text-brown mb-5">
                  Contact & Shipping Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <input
                    required
                    placeholder="Phone Number *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="Street Address / Apartment *"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="State *"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                    />
                    <input
                      required
                      placeholder="PIN Code *"
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm focus:outline-none focus:ring-2 focus:ring-sage"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-soft">
                <h2 className="font-serif text-xl font-bold text-brown mb-5">
                  Payment Method
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("online")}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      paymentMethod === "online"
                        ? "border-sage-dark bg-sage-light/25"
                        : "border-border-soft bg-cream"
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-brown" />
                    <div>
                      <p className="text-sm font-semibold text-brown">UPI / Cards / Netbanking</p>
                      <p className="text-xs text-muted">Instant & secure</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      paymentMethod === "cod"
                        ? "border-sage-dark bg-sage-light/25"
                        : "border-border-soft bg-cream"
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-brown" />
                    <div>
                      <p className="text-sm font-semibold text-brown">Cash on Delivery</p>
                      <p className="text-xs text-muted">Pay when it arrives</p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-soft h-fit sticky top-24">
              <h2 className="font-serif text-xl font-bold text-brown mb-5">
                Order Summary
              </h2>
              <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.variantId} className="flex justify-between text-sm">
                    <div>
                      <p className="font-medium text-brown">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-brown">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div className="flex gap-2 mb-5">
                <input
                  placeholder="Coupon code (TURTLE10)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-cream border border-border-soft text-xs focus:outline-none focus:ring-2 focus:ring-sage"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="px-4 py-2.5 rounded-full bg-sage text-brown text-xs font-semibold hover:bg-sage-dark hover:text-white transition-colors"
                >
                  Apply
                </button>
              </div>

              <div className="border-t border-border-soft pt-4 space-y-2 text-sm mb-6">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(sub)}</span>
                </div>
                {discountApplied && (
                  <div className="flex justify-between text-sage-dark font-medium">
                    <span>Discount (TURTLE10)</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Shipping
                  </span>
                  <span>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-brown pt-2 border-t border-border-soft">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <button type="submit" className="btn-pill bg-brown text-white w-full py-4 text-base">
                <ShieldCheck className="w-5 h-5" />
                Place Order ({formatPrice(total)})
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
