"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { User, Package, MapPin, Heart, LogOut, Eye, EyeOff, ArrowRight, Check, MessageSquarePlus, FileText, ExternalLink } from "lucide-react";
import { useAuthStore, type UserOrder } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { getOrderBillingId, downloadOrderInvoice } from "@/lib/invoice";
import { AnimateOnScroll } from "@/components/ui/motion";
import { OrderFeedbackModal } from "@/components/order/order-feedback-modal";

export default function AccountPage() {
  const { user, orders, addresses, login, signup, loginWithGoogle, logout, updateProfile } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleName, setGoogleName] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [tab, setTab] = useState<"profile" | "orders" | "addresses">("profile");
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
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

    const params = new URLSearchParams(window.location.search);
    if (params.get("google_setup") === "1") {
      setGoogleModalOpen(true);
      setGoogleError("Real Google OAuth keys not configured yet — use quick continue below or add GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET.");
    } else if (params.get("google_error")) {
      setAuthError("Google Sign-In failed. Please try again.");
    }

    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.user?.email) {
          loginWithGoogle({ name: data.user.name, email: data.user.email });
        }
      })
      .catch(() => {});
  }, [loginWithGoogle]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
    }
  }, [user]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (authMode === "signup") {
      if (!/^[a-zA-Z\s]{2,}$/.test(authForm.name.trim())) {
        setAuthError("Please enter a valid name (letters only, min 2 characters).");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authForm.email.trim())) {
        setAuthError("Please enter a valid email address.");
        return;
      }
      if (authForm.phone && !/^\d{10}$/.test(authForm.phone)) {
        setAuthError("Please enter a valid 10-digit phone number.");
        return;
      }
      if (authForm.password.length < 6) {
        setAuthError("Password must be at least 6 characters.");
        return;
      }
      const res = signup({
        name: authForm.name,
        email: authForm.email,
        phone: authForm.phone,
        password: authForm.password,
      });
      if (!res.ok) {
        setAuthError(res.error || "Could not create account.");
      }
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authForm.email.trim())) {
        setAuthError("Please enter a valid email address.");
        return;
      }
      if (!authForm.password) {
        setAuthError("Please enter your password.");
        return;
      }
      const res = login(authForm.email, authForm.password);
      if (!res.ok) {
        setAuthError(res.error || "Invalid credentials.");
      }
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z\s]{2,}$/.test(profileName.trim())) return;
    updateProfile({ name: profileName, phone: profilePhone });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted">
        Loading account...
      </div>
    );
  }

  // ── Logged Out: Sign In / Create Account UI ──────────────────────────────────
  if (!user) {
    return (
      <section className="py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-md mx-auto">
          <AnimateOnScroll>
            <div className="text-center mb-8">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
                TURTLE™ ACCOUNT
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-brown mb-2">
                {authMode === "login" ? "Welcome back." : "Join Turtle."}
              </h1>
              <p className="text-sm text-brown-light">
                {authMode === "login"
                  ? "Sign in to view your orders, saved addresses & wishlist."
                  : "Create an account for faster checkout and order tracking."}
              </p>
            </div>

            <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 shadow-sm">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#DFC8AC]/70 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                  }}
                  className={`py-2.5 rounded-full text-xs uppercase tracking-[0.14em] transition-all cursor-pointer ${
                    authMode === "login"
                      ? "bg-brown text-ivory font-medium"
                      : "text-brown-light hover:text-brown"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setAuthError("");
                  }}
                  className={`py-2.5 rounded-full text-xs uppercase tracking-[0.14em] transition-all cursor-pointer ${
                    authMode === "signup"
                      ? "bg-brown text-ivory font-medium"
                      : "text-brown-light hover:text-brown"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} noValidate className="space-y-4">
                {authMode === "signup" && (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={authForm.name}
                      onChange={(e) => {
                        setAuthForm({
                          ...authForm,
                          name: e.target.value.replace(/[^a-zA-Z\s]/g, ""),
                        });
                        if (authError) setAuthError("");
                      }}
                      placeholder="Aarav Mehta"
                      className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={authForm.email}
                    onChange={(e) => {
                      setAuthForm({ ...authForm, email: e.target.value });
                      if (authError) setAuthError("");
                    }}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                  />
                </div>

                {authMode === "signup" && (
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={authForm.phone}
                      onChange={(e) => {
                        setAuthForm({
                          ...authForm,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        });
                        if (authError) setAuthError("");
                      }}
                      placeholder="9876543210"
                      className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={authForm.password}
                      onChange={(e) => {
                        setAuthForm({ ...authForm, password: e.target.value });
                        if (authError) setAuthError("");
                      }}
                      placeholder={authMode === "signup" ? "Min 6 characters" : "Enter your password"}
                      className="w-full px-4 py-3 pr-11 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-brown cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-coral bg-[#F8F1E7] border border-coral/30 rounded-xl px-3.5 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-pill bg-brown text-ivory w-full py-3.5 text-xs uppercase tracking-[0.14em]"
                >
                  {authMode === "login" ? "Sign In" : "Create Account"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>

              {/* OR Divider + Continue with Google */}
              <div className="my-5 flex items-center gap-3">
                <span className="flex-1 h-px bg-brown/12" />
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted">
                  OR
                </span>
                <span className="flex-1 h-px bg-brown/12" />
              </div>

              <button
                type="button"
                onClick={() => {
                  setGoogleError("");
                  window.location.href = "/api/auth/google";
                }}
                className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-full bg-[#F8F1E7] border border-brown/18 text-sm font-medium text-brown hover:bg-[#DFC8AC]/60 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </button>

              {googleModalOpen && (
                <div className="mt-5 p-5 rounded-2xl bg-[#F8F1E7] border border-brown/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-brown">
                      Continue with your Google Account
                    </p>
                    <button
                      type="button"
                      onClick={() => setGoogleModalOpen(false)}
                      className="text-xs text-muted hover:text-brown cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    value={googleName}
                    onChange={(e) => {
                      setGoogleName(e.target.value.replace(/[^a-zA-Z\s]/g, ""));
                      if (googleError) setGoogleError("");
                    }}
                    placeholder="Your Name (e.g. Dhruv Baisla)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC] border border-brown/12 text-xs text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                  />
                  <input
                    type="email"
                    value={googleEmail}
                    onChange={(e) => {
                      setGoogleEmail(e.target.value);
                      if (googleError) setGoogleError("");
                    }}
                    placeholder="Gmail Address (e.g. name@gmail.com)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC] border border-brown/12 text-xs text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
                  />
                  {googleError && (
                    <p className="text-[11px] text-coral">{googleError}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!/^[a-zA-Z\s]{2,}$/.test(googleName.trim())) {
                        setGoogleError("Please enter your name.");
                        return;
                      }
                      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(googleEmail.trim())) {
                        setGoogleError("Please enter a valid Gmail/email address.");
                        return;
                      }
                      loginWithGoogle({ name: googleName, email: googleEmail });
                      setGoogleModalOpen(false);
                    }}
                    className="btn-pill bg-brown text-ivory w-full py-2.5 text-xs uppercase tracking-[0.12em]"
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    );
  }

  // ── Logged In: Customer Dashboard ────────────────────────────────────────────
  const userOrders = orders.filter((o) => o.userEmail === user.email);
  const userAddresses = addresses.filter((a) => a.userEmail === user.email);

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimateOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
              WELCOME BACK
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-brown mb-1">
              {user.name}
            </h1>
            <p className="text-muted text-sm">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              void fetch("/api/auth/me", { method: "DELETE" }).catch(() => {});
              logout();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-brown/20 text-xs uppercase tracking-[0.14em] text-brown hover:bg-[#DFC8AC] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </AnimateOnScroll>

        <div className="grid md:grid-cols-[240px_1fr] gap-8">
          {/* Sidebar */}
          <div className="space-y-2">
            {[
              { id: "profile", label: "Profile", icon: User },
              { id: "orders", label: `Orders (${userOrders.length})`, icon: Package },
              { id: "addresses", label: `Addresses (${userAddresses.length})`, icon: MapPin },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id as typeof tab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer ${
                  tab === id
                    ? "bg-[#DFC8AC] text-brown"
                    : "bg-[#DFC8AC] text-brown-light hover:bg-[#DFC8AC]/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <Link
              href="/wishlist"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium bg-[#DFC8AC] text-brown-light hover:bg-[#DFC8AC]/60 transition-all"
            >
              <Heart className="w-4 h-4" />
              Wishlist
            </Link>
          </div>

          {/* Content */}
          <div className="bg-[#DFC8AC] rounded-3xl p-6 sm:p-8 border border-brown/12">
            {tab === "profile" && (
              <form onSubmit={handleProfileSave}>
                <h2 className="font-serif text-2xl text-brown mb-5">
                  Personal Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Full Name</label>
                    <input
                      value={profileName}
                      onChange={(e) =>
                        setProfileName(e.target.value.replace(/[^a-zA-Z\s]/g, ""))
                      }
                      className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown focus:outline-none focus:border-copper-deep"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Email</label>
                    <input
                      value={user.email}
                      disabled
                      className="w-full px-4 py-3 rounded-2xl bg-[#DFC8AC]/50 border border-brown/10 text-sm text-muted cursor-not-allowed"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-muted mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={profilePhone}
                      onChange={(e) =>
                        setProfilePhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                      }
                      placeholder="9876543210"
                      className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown focus:outline-none focus:border-copper-deep"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-6">
                  <button type="submit" className="btn-pill bg-brown text-ivory">
                    {profileSaved ? (
                      <>
                        <Check className="w-4 h-4" /> Saved
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            )}

            {tab === "orders" && (
              <div>
                <h2 className="font-serif text-2xl text-brown mb-5">
                  Orders & Tracking
                </h2>
                {userOrders.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-brown-light text-sm mb-5">
                      Once you place an order, you can track its status right here.
                    </p>
                    <Link href="/shop" className="btn-pill bg-brown text-ivory">
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-brown">{order.id}</p>
                            <span className="text-[10px] font-mono bg-[#DFC8AC] text-brown px-2 py-0.5 rounded-full">
                              {getOrderBillingId(order)}
                            </span>
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            {order.date} · {order.itemsCount} item(s)
                            {order.awbCode ? ` · AWB: ${order.awbCode}` : ""}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => downloadOrderInvoice(order)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-brown/15 text-brown text-[11px] font-medium hover:border-copper-deep cursor-pointer"
                          >
                            <FileText className="w-3 h-3" /> Invoice
                          </button>
                          {order.trackingUrl && (
                            <a
                              href={order.trackingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sage-light border border-sage-dark/25 text-brown text-[11px] font-medium"
                            >
                              Track Live <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {order.status === "Delivered" && (
                            feedbackDoneIds.includes(order.id) ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-mono uppercase">
                                <Check className="w-3 h-3" /> Feedback Sent
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setFeedbackOrder(order)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DFC8AC] border border-brown/15 text-brown text-[11px] font-medium hover:border-copper-deep cursor-pointer"
                              >
                                <MessageSquarePlus className="w-3.5 h-3.5" />
                                Give Feedback
                              </button>
                            )
                          )}
                          <div className="text-right">
                            <p className="text-sm font-semibold text-brown">
                              {formatPrice(order.total)}
                            </p>
                            <span className="text-[10px] font-mono uppercase tracking-[0.14em] bg-[#DFC8AC] text-brown px-2.5 py-0.5 rounded-full">
                              {order.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <OrderFeedbackModal
              order={feedbackOrder}
              authorName={user?.name || ""}
              onClose={() => setFeedbackOrder(null)}
              onSubmitted={(id) =>
                setFeedbackDoneIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
              }
            />

            {tab === "addresses" && (
              <div>
                <h2 className="font-serif text-2xl text-brown mb-5">
                  Saved Addresses
                </h2>
                {userAddresses.length === 0 ? (
                  <p className="text-sm text-brown-light">
                    Your saved shipping addresses will appear here after your first checkout.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {userAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10"
                      >
                        <p className="text-sm font-medium text-brown">{addr.address}</p>
                        <p className="text-xs text-brown-light mt-1">
                          {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
