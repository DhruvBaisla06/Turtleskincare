"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { CheckCircle2, ShieldCheck, Truck, CreditCard, Banknote, ArrowLeft, Loader2, MapPin, FileText } from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}
import { useCartStore, useAuthStore, useCouponStore, useShippingStore, type CouponCode, type UserOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { downloadOrderInvoice } from "@/lib/invoice";
import { AnimateOnScroll } from "@/components/ui/motion";

const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCartStore();
  const { user, addOrder, addAddress } = useAuthStore();
  const coupons = useCouponStore((s) => s.coupons);
  const shippingConfig = useShippingStore((s) => s.shipping);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState("#TRT-104290");
  const [placedBillingId, setPlacedBillingId] = useState("");
  const [placedOrderSnapshot, setPlacedOrderSnapshot] = useState<UserOrder | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<"idle" | "loading" | "found" | "error">("idle");
  const [districtOptions, setDistrictOptions] = useState<string[]>([]);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (form.pincode.length !== 6) {
      setPincodeStatus("idle");
      setDistrictOptions([]);
      return;
    }

    let cancelled = false;
    const lookupPincode = async () => {
      setPincodeStatus("loading");
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${form.pincode}`);
        const data = await res.json();
        const entry = Array.isArray(data) ? data[0] : null;
        if (!cancelled && entry?.Status === "Success" && Array.isArray(entry.PostOffice) && entry.PostOffice.length > 0) {
          const postOffices = entry.PostOffice as Array<{ District: string; State: string }>;
          const districts = Array.from(new Set(postOffices.map((po) => po.District).filter(Boolean)));
          const detectedState = postOffices[0].State || "";
          const matchedState =
            INDIAN_STATES.find((s) => s.toLowerCase() === detectedState.toLowerCase()) || detectedState;

          setDistrictOptions(districts);
          setForm((prev) => ({
            ...prev,
            state: matchedState,
            city: districts[0] || prev.city,
          }));
          setPincodeStatus("found");
        } else if (!cancelled) {
          setDistrictOptions([]);
          setPincodeStatus("error");
        }
      } catch {
        if (!cancelled) {
          setDistrictOptions([]);
          setPincodeStatus("error");
        }
      }
    };

    lookupPincode();
    return () => {
      cancelled = true;
    };
  }, [form.pincode]);

  const sub = subtotal();
  const discount = appliedCoupon
    ? Math.round(sub * (appliedCoupon.discountPercent / 100))
    : 0;
  const freeMin = shippingConfig.freeDeliveryMin ?? 59900;
  const baseDeliveryFee = shippingConfig.deliveryFee ?? 4900;
  const shipping = sub === 0 || (freeMin > 0 && sub >= freeMin) ? 0 : baseDeliveryFee;
  const total = sub - discount + shipping;

  const applyCoupon = () => {
    const clean = coupon.trim().toUpperCase();
    const matched = coupons.find((c) => c.code === clean && c.isActive);
    if (matched) {
      setAppliedCoupon(matched);
      setCouponError("");
    } else {
      setAppliedCoupon(null);
      setCouponError("Invalid or inactive coupon code.");
    }
  };

  const finalizeOrder = () => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const ownerEmail = user?.email || form.email.trim().toLowerCase();
    const orderItems = items.map((i) => ({
      name: i.name,
      size: i.size,
      quantity: i.quantity,
      price: i.price,
    }));
    const { orderId, billingId } = addOrder({
      userEmail: ownerEmail,
      customerName: form.fullName.trim(),
      phone: form.phone,
      address: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      paymentMethod,
      items: orderItems,
      subtotal: sub,
      discountAmount: discount,
      couponCode: appliedCoupon?.code,
      shippingFee: shipping,
      total,
      itemsCount: itemCount,
    });
    if (ownerEmail && form.address && form.pincode) {
      addAddress({
        userEmail: ownerEmail,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      });
    }
    setPlacedOrderId(orderId);
    setPlacedBillingId(billingId);
    setPlacedOrderSnapshot({
      id: orderId,
      billingId,
      userEmail: ownerEmail,
      customerName: form.fullName.trim(),
      phone: form.phone,
      address: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      paymentMethod,
      items: orderItems,
      subtotal: sub,
      discountAmount: discount,
      couponCode: appliedCoupon?.code,
      shippingFee: shipping,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      total,
      itemsCount: itemCount,
      status: "Confirmed",
    });
    clearCart();
    setOrderPlaced(true);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError("");

    if (paymentMethod === "cod") {
      finalizeOrder();
      return;
    }

    if (!window.Razorpay) {
      setPaymentError("Razorpay checkout is still loading. Please wait a second and try again.");
      return;
    }

    const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!razorpayKeyId) {
      setPaymentError("Razorpay public key is not configured.");
      return;
    }

    setIsPaying(true);
    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          currency: "INR",
          receipt: `trt_${Date.now()}`,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.order_id) {
        setPaymentError(orderData.error || "Could not initialize Razorpay payment.");
        setIsPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Turtle Skincare",
        description: "Turtle Skincare Order",
        order_id: orderData.order_id,
        prefill: {
          name: form.fullName.trim(),
          email: user?.email || form.email.trim(),
          contact: form.phone,
        },
        theme: { color: "#541628" },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
            setPaymentError("Payment cancelled. You can retry anytime.");
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setPaymentError(verifyData.error || "Payment verification failed.");
              setIsPaying(false);
              return;
            }
            setIsPaying(false);
            finalizeOrder();
          } catch {
            setPaymentError("Could not verify payment. Please contact support.");
            setIsPaying(false);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPaymentError(resp.error?.description || "Payment failed. Please try again.");
        setIsPaying(false);
      });

      rzp.open();
    } catch {
      setPaymentError("Network error while starting payment. Please try again.");
      setIsPaying(false);
    }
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
          <div className="bg-cream rounded-2xl p-4 text-xs text-brown-light mb-5 space-y-1">
            <div>Order ID: <strong className="text-brown font-mono">{placedOrderId}</strong></div>
            <div>Billing ID: <strong className="text-brown font-mono">{placedBillingId}</strong></div>
          </div>
          <div className="space-y-3">
            {placedOrderSnapshot && (
              <button
                type="button"
                onClick={() => downloadOrderInvoice(placedOrderSnapshot)}
                className="btn-pill bg-sand text-brown border border-brown/20 w-full"
              >
                <FileText className="w-4 h-4" />
                Download Invoice
              </button>
            )}
            <Link href="/shop" className="btn-pill bg-brown text-white w-full">
              Continue Shopping
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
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
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value.replace(/[^a-zA-Z\s]/g, "") })
                    }
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                  />
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-Digit Phone Number *"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
                    }
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="Street Address / Apartment *"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper sm:col-span-2"
                  />

                  {/* PIN Code (Auto-detects State & District) */}
                  <div className="sm:col-span-2">
                    <div className="relative">
                      <input
                        required
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6-Digit PIN Code (Auto-detects State & District) *"
                        value={form.pincode}
                        onChange={(e) =>
                          setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })
                        }
                        className="w-full px-4 py-3 pr-10 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                      />
                      {pincodeStatus === "loading" && (
                        <Loader2 className="w-4 h-4 text-copper-deep animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
                      )}
                      {pincodeStatus === "found" && (
                        <MapPin className="w-4 h-4 text-copper-deep absolute right-3.5 top-1/2 -translate-y-1/2" />
                      )}
                    </div>
                    {pincodeStatus === "found" && (
                      <p className="text-[11px] text-copper-deep mt-1.5 px-1">
                        Detected: {form.city}, {form.state}
                      </p>
                    )}
                    {pincodeStatus === "error" && (
                      <p className="text-[11px] text-coral mt-1.5 px-1">
                        Could not auto-detect PIN code — please select State & enter District manually.
                      </p>
                    )}
                  </div>

                  {/* All-India State Dropdown */}
                  <select
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                  >
                    <option value="">Select State / UT *</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  {/* District / City (Dropdown if multiple from pincode, else text input) */}
                  {districtOptions.length > 1 ? (
                    <select
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                    >
                      <option value="">Select District *</option>
                      {districtOptions.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required
                      placeholder="District / City *"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm text-brown focus:outline-none focus:ring-2 focus:ring-copper"
                    />
                  )}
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
              <div className="mb-5">
                <div className="flex gap-2">
                  <input
                    placeholder="Coupon code (e.g. TURTLE10)"
                    value={coupon}
                    onChange={(e) => {
                      setCoupon(e.target.value.toUpperCase());
                      if (couponError) setCouponError("");
                    }}
                    className="flex-1 px-4 py-2.5 rounded-full bg-cream border border-border-soft text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-sage"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="px-4 py-2.5 rounded-full bg-sage text-brown text-xs font-semibold hover:bg-sage-dark hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponError && (
                  <p className="text-[11px] text-coral mt-1.5 px-2">{couponError}</p>
                )}
              </div>

              <div className="border-t border-border-soft pt-4 space-y-2 text-sm mb-6">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatPrice(sub)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-sage-dark font-medium">
                    <span>
                      Discount ({appliedCoupon.code} · {appliedCoupon.discountPercent}% OFF)
                    </span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Shipping
                  </span>
                  <span>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
                </div>
                {shipping > 0 && freeMin > 0 && (
                  <p className="text-[11px] text-copper-deep">
                    Add {formatPrice(freeMin - sub)} more for FREE delivery!
                  </p>
                )}
                <div className="flex justify-between text-lg font-bold text-brown pt-2 border-t border-border-soft">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              {paymentError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-2.5 mb-4">
                  {paymentError}
                </p>
              )}

              <button
                type="submit"
                disabled={isPaying}
                className="btn-pill bg-brown text-white w-full py-4 text-base disabled:opacity-60"
              >
                {isPaying ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ShieldCheck className="w-5 h-5" />
                )}
                {isPaying
                  ? "Opening Razorpay..."
                  : paymentMethod === "online"
                    ? `Pay Now (${formatPrice(total)})`
                    : `Place COD Order (${formatPrice(total)})`}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
