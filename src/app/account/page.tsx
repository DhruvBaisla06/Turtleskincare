"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { User, Package, MapPin, Heart, LogOut, Eye, EyeOff, ArrowRight, Check } from "lucide-react";
import { useAuthStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/motion";

export default function AccountPage() {
  const { user, orders, addresses, login, signup, logout, updateProfile } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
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

  useEffect(() => {
    setMounted(true);
  }, []);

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

            <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 shadow-sm">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-[#EFE3CE]/70 mb-6">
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
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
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
                    className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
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
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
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
                      className="w-full px-4 py-3 pr-11 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep"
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
                  <p className="text-xs text-coral bg-[#FAF7F2] border border-coral/30 rounded-xl px-3.5 py-2">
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
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-brown/20 text-xs uppercase tracking-[0.14em] text-brown hover:bg-[#EFE3CE] transition-colors cursor-pointer self-start sm:self-auto"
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
                    ? "bg-[#EFE3CE] text-brown"
                    : "bg-[#F6F0E6] text-brown-light hover:bg-[#EFE3CE]/60"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <Link
              href="/wishlist"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium bg-[#F6F0E6] text-brown-light hover:bg-[#EFE3CE]/60 transition-all"
            >
              <Heart className="w-4 h-4" />
              Wishlist
            </Link>
          </div>

          {/* Content */}
          <div className="bg-[#F6F0E6] rounded-3xl p-6 sm:p-8 border border-brown/12">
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
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown focus:outline-none focus:border-copper-deep"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Email</label>
                    <input
                      value={user.email}
                      disabled
                      className="w-full px-4 py-3 rounded-2xl bg-[#EFE3CE]/50 border border-brown/10 text-sm text-muted cursor-not-allowed"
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
                      className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown focus:outline-none focus:border-copper-deep"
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
                        className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-brown">{order.id}</p>
                          <p className="text-xs text-muted">
                            {order.date} · {order.itemsCount} item(s)
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-brown">
                            {formatPrice(order.total)}
                          </p>
                          <span className="text-[10px] font-mono uppercase tracking-[0.14em] bg-[#EFE3CE] text-brown px-2.5 py-0.5 rounded-full">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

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
                        className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10"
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
