"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Sparkles,
  Users,
  MessageSquare,
  Star,
  Lock,
  Check,
  Eye,
  ExternalLink,
  RotateCcw,
  Trash2,
  LogOut,
} from "lucide-react";
import { PRODUCTS } from "@/lib/constants";
import {
  useSaleStore,
  useAuthStore,
  useReviewStore,
  useInquiryStore,
  useProductAdminStore,
  type OrderStatus,
} from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/motion";

const ORDER_STATUSES: OrderStatus[] = [
  "Confirmed",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

type AdminTab =
  | "overview"
  | "orders"
  | "products"
  | "sale"
  | "customers"
  | "reviews"
  | "inquiries";

export default function AdminPage() {
  const { sale, updateSale, toggleProduct } = useSaleStore();
  const { orders, accounts, addresses, updateOrderStatus } = useAuthStore();
  const { reviews, deleteReview } = useReviewStore();
  const { contacts, collabs } = useInquiryStore();
  const { overrides, setOverride } = useProductAdminStore();

  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passError, setPassError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [savedNotice, setSavedNotice] = useState(false);
  const [orderFilter, setOrderFilter] = useState<string>("All");

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = await res.json();
        if (active && data.authenticated) {
          setUnlocked(true);
        }
      } catch {
        // Ignore network errors on initial check
      } finally {
        if (active) setMounted(true);
      }
    };

    const lockUntil = Number(localStorage.getItem("turtle_admin_lock_until") || "0");
    if (lockUntil > Date.now()) {
      setLockoutSeconds(Math.ceil((lockUntil - Date.now()) / 1000));
    }

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          localStorage.removeItem("turtle_admin_lock_until");
          setPassError("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0 || isVerifying) return;
    setIsVerifying(true);
    setPassError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();

      if (res.ok && data.ok) {
        localStorage.removeItem("turtle_admin_lock_until");
        setUnlocked(true);
        setPassError("");
      } else if (res.status === 429 && data.retryAfterSeconds) {
        const until = Date.now() + data.retryAfterSeconds * 1000;
        localStorage.setItem("turtle_admin_lock_until", String(until));
        setLockoutSeconds(data.retryAfterSeconds);
        setPassError(data.error || "Too many failed attempts.");
      } else {
        setPassError(data.error || "Incorrect passcode.");
      }
    } catch {
      setPassError("Unable to verify passcode right now.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLock = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    setUnlocked(false);
    setPasscode("");
  };

  const handleSaveSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("turtle_sale_popup_dismissed");
    }
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-muted">
        Loading Admin Panel...
      </div>
    );
  }

  if (!unlocked) {
    return (
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-md mx-auto bg-[#F6F0E6] border border-brown/12 rounded-3xl p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EFE3CE] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5 text-brown" />
          </div>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
            TURTLE™ ADMIN PANEL
          </p>
          <h1 className="font-serif text-3xl text-brown mb-2">Store Control</h1>
          <p className="text-xs text-brown-light mb-6">
            Enter admin passcode to manage orders, products, customers, reviews,
            inquiries, and live sales.
          </p>

          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              disabled={lockoutSeconds > 0 || isVerifying}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (passError) setPassError("");
              }}
              placeholder="Enter Admin Passcode"
              className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown text-center placeholder:text-muted focus:outline-none focus:border-copper-deep disabled:opacity-50"
            />
            {lockoutSeconds > 0 ? (
              <p className="text-xs text-coral bg-[#FAF7F2] border border-coral/30 rounded-xl px-3 py-2">
                Rate limit reached. Locked for{" "}
                <strong>
                  {String(Math.floor(lockoutSeconds / 60)).padStart(2, "0")}:
                  {String(lockoutSeconds % 60).padStart(2, "0")}
                </strong>
              </p>
            ) : (
              passError && <p className="text-xs text-coral">{passError}</p>
            )}
            <button
              type="submit"
              disabled={lockoutSeconds > 0 || isVerifying}
              className="btn-pill bg-brown text-ivory w-full py-3.5 text-xs uppercase tracking-[0.14em] disabled:opacity-50"
            >
              {isVerifying
                ? "Verifying..."
                : lockoutSeconds > 0
                  ? "Temporarily Locked"
                  : "Unlock Admin Panel"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const filteredOrders =
    orderFilter === "All"
      ? orders
      : orders.filter((o) => o.status === orderFilter);

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: Package, badge: orders.length },
    { id: "products", label: "Products", icon: ShoppingBag, badge: PRODUCTS.length },
    { id: "sale", label: "Sale & Popup", icon: Sparkles },
    { id: "customers", label: "Customers", icon: Users, badge: accounts.length },
    { id: "reviews", label: "Reviews", icon: Star, badge: reviews.length },
    {
      id: "inquiries",
      label: "Inquiries & Collabs",
      icon: MessageSquare,
      badge: contacts.length + collabs.length,
    },
  ];

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Header */}
        <AnimateOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-brown/12">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-2">
              TURTLE™ STORE MANAGEMENT
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl text-brown">
              Admin Panel
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/sale"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#EFE3CE] text-brown text-xs uppercase tracking-[0.12em] hover:bg-[#E0D1B8] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              View Sale Page
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-brown/20 text-brown text-xs uppercase tracking-[0.12em] hover:bg-[#F6F0E6] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock Admin
            </button>
          </div>
        </AnimateOnScroll>

        <div className="grid lg:grid-cols-[240px_1fr] gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-3 space-y-1">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm transition-all cursor-pointer ${
                    active
                      ? "bg-brown text-ivory font-medium"
                      : "text-brown-light hover:bg-[#EFE3CE]/60 hover:text-brown"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {label}
                  </span>
                  {typeof badge === "number" && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        active
                          ? "bg-[#FAF7F2]/20 text-ivory"
                          : "bg-[#EFE3CE] text-brown"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content Panel */}
          <div className="space-y-6">
            {/* ── 1. OVERVIEW ──────────────────────────────────────────────── */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Total Revenue",
                      value: formatPrice(totalRevenue),
                      sub: `${orders.length} total orders`,
                    },
                    {
                      label: "Registered Users",
                      value: String(accounts.length),
                      sub: "Customer accounts",
                    },
                    {
                      label: "Active Products",
                      value: String(PRODUCTS.length),
                      sub: `${sale.productIds.length} on sale`,
                    },
                    {
                      label: "Reviews & Inquiries",
                      value: String(reviews.length + contacts.length + collabs.length),
                      sub: `${reviews.length} reviews · ${contacts.length + collabs.length} msgs`,
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-5"
                    >
                      <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted mb-2">
                        {kpi.label}
                      </p>
                      <p className="font-serif text-3xl text-brown">{kpi.value}</p>
                      <p className="text-xs text-brown-light mt-1">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Live Sale Status Card */}
                <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-copper-deep mb-1">
                      ACTIVE CAMPAIGN STATUS
                    </p>
                    <h2 className="font-serif text-2xl text-brown">
                      {sale.saleName} — {sale.discountText}
                    </h2>
                    <p className="text-xs text-brown-light mt-1">
                      Menu &amp; Sale Page:{" "}
                      <strong className="text-brown">
                        {sale.isActive ? "ADDED (LIVE)" : "REMOVED (OFF)"}
                      </strong>{" "}
                      · Popup:{" "}
                      <strong className="text-brown">
                        {sale.showPopup ? "ENABLED" : "HIDDEN"}
                      </strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("sale")}
                    className="btn-pill bg-brown text-ivory text-xs uppercase tracking-[0.12em] shrink-0"
                  >
                    Manage Sale
                  </button>
                </div>

                {/* Recent Orders Preview */}
                <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-2xl text-brown">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="text-xs uppercase tracking-[0.14em] text-copper-deep hover:text-brown cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="text-sm text-brown-light py-4">
                      No orders placed yet. Orders placed from Checkout will appear
                      here automatically.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10 flex flex-wrap items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-brown">
                              {order.id} · {order.customerName || order.userEmail}
                            </p>
                            <p className="text-xs text-muted">
                              {order.date} · {order.itemsCount} item(s)
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-brown">
                              {formatPrice(order.total)}
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-[0.14em] bg-[#EFE3CE] text-brown px-3 py-1 rounded-full">
                              {order.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 2. ORDERS ────────────────────────────────────────────────── */}
            {activeTab === "orders" && (
              <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-brown">
                      Orders &amp; Fulfillment
                    </h2>
                    <p className="text-xs text-brown-light mt-1">
                      Track customer orders and update delivery status in real time.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["All", ...ORDER_STATUSES].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderFilter(st)}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                          orderFilter === st
                            ? "bg-brown text-ivory"
                            : "bg-[#FAF7F2] text-brown-light border border-brown/12 hover:text-brown"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <p className="text-sm text-brown-light py-10 text-center">
                    No orders found in this filter.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="p-5 rounded-2xl bg-[#FAF7F2] border border-brown/12 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono font-semibold text-sm text-brown">
                                {order.id}
                              </span>
                              <span className="text-xs text-muted">
                                {order.date}
                              </span>
                            </div>
                            <p className="text-sm text-brown mt-1">
                              <strong>{order.customerName || "Customer"}</strong> ·{" "}
                              {order.userEmail}
                              {order.phone ? ` · ${order.phone}` : ""}
                            </p>
                            {order.address && (
                              <p className="text-xs text-brown-light mt-0.5">
                                {order.address}, {order.city}, {order.state} —{" "}
                                {order.pincode}
                                {order.paymentMethod
                                  ? ` · ${order.paymentMethod.toUpperCase()}`
                                  : ""}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-base font-semibold text-brown">
                              {formatPrice(order.total)}
                            </span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="px-3.5 py-2 rounded-full bg-[#EFE3CE] border border-brown/15 text-xs font-medium text-brown focus:outline-none cursor-pointer"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {order.items && order.items.length > 0 && (
                          <div className="pt-3 border-t border-brown/10 flex flex-wrap gap-2">
                            {order.items.map((item, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-[#F6F0E6] border border-brown/10 px-3 py-1 rounded-full text-brown"
                              >
                                {item.name} ({item.size}) × {item.quantity}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── 3. PRODUCTS ──────────────────────────────────────────────── */}
            {activeTab === "products" && (
              <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-serif text-3xl text-brown">
                    Products &amp; Inventory
                  </h2>
                  <p className="text-xs text-brown-light mt-1">
                    Manage pricing, stock counts, and bestseller status.
                  </p>
                </div>

                <div className="space-y-3">
                  {PRODUCTS.map((product) => {
                    const ov = overrides[product.id] || {};
                    const currentPrice =
                      ov.sellingPrice ?? product.variants[0].sellingPrice;
                    const currentStock = ov.stock ?? product.variants[0].stock;
                    const isBest = ov.isBestseller ?? product.isBestseller;

                    return (
                      <div
                        key={product.id}
                        className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10 grid sm:grid-cols-[1fr_auto_auto_auto] items-center gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-brown truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted">
                            {product.category} · {product.variants[0].size}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted">₹</span>
                          <input
                            type="number"
                            value={Math.round(currentPrice / 100)}
                            onChange={(e) =>
                              setOverride(product.id, {
                                sellingPrice: Math.max(0, Number(e.target.value)) * 100,
                              })
                            }
                            className="w-20 px-3 py-1.5 rounded-xl bg-[#F6F0E6] border border-brown/15 text-xs text-brown"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-muted">Stock:</span>
                          <input
                            type="number"
                            value={currentStock}
                            onChange={(e) =>
                              setOverride(product.id, {
                                stock: Math.max(0, Number(e.target.value)),
                              })
                            }
                            className="w-16 px-3 py-1.5 rounded-xl bg-[#F6F0E6] border border-brown/15 text-xs text-brown"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setOverride(product.id, { isBestseller: !isBest })
                          }
                          className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                            isBest
                              ? "bg-brown text-ivory"
                              : "bg-[#EFE3CE] text-brown-light"
                          }`}
                        >
                          {isBest ? "Bestseller ★" : "Standard"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── 4. SALE & POPUP ──────────────────────────────────────────── */}
            {activeTab === "sale" && (
              <form
                onSubmit={handleSaveSale}
                className="grid lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-6 bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-brown">
                      Sale &amp; Popup Settings
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        sessionStorage.removeItem("turtle_sale_popup_dismissed");
                        setSavedNotice(true);
                        setTimeout(() => setSavedNotice(false), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-copper-deep hover:text-brown cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset Popup
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => updateSale({ isActive: !sale.isActive })}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        sale.isActive
                          ? "bg-brown text-ivory border-brown"
                          : "bg-[#FAF7F2] text-brown-light border-brown/15"
                      }`}
                    >
                      <p className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-75">
                        MENU &amp; SALE PAGE
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        {sale.isActive ? "ADDED (ON)" : "REMOVED (OFF)"}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => updateSale({ showPopup: !sale.showPopup })}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        sale.showPopup
                          ? "bg-brown text-ivory border-brown"
                          : "bg-[#FAF7F2] text-brown-light border-brown/15"
                      }`}
                    >
                      <p className="text-[10px] font-mono uppercase tracking-[0.16em] opacity-75">
                        SITE POPUP
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        {sale.showPopup ? "ENABLED" : "HIDDEN"}
                      </p>
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Sale Name
                    </label>
                    <input
                      value={sale.saleName}
                      onChange={(e) => updateSale({ saleName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                        Offer Badge
                      </label>
                      <input
                        value={sale.badgeText}
                        onChange={(e) => updateSale({ badgeText: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                        Discount Text
                      </label>
                      <input
                        value={sale.discountText}
                        onChange={(e) => updateSale({ discountText: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Coupon Code
                    </label>
                    <input
                      value={sale.couponCode}
                      onChange={(e) =>
                        updateSale({ couponCode: e.target.value.toUpperCase() })
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm font-mono text-brown"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Sale Description
                    </label>
                    <textarea
                      rows={3}
                      value={sale.description}
                      onChange={(e) => updateSale({ description: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#FAF7F2] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-pill bg-brown text-ivory w-full py-3.5 text-xs uppercase tracking-[0.14em]"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="w-4 h-4" /> Published to Site &amp; Popup!
                      </>
                    ) : (
                      "Save & Publish Sale"
                    )}
                  </button>
                </div>

                <div className="lg:col-span-6 bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl text-brown">
                      Offer Products
                    </h3>
                    <span className="text-xs font-mono bg-[#EFE3CE] text-brown px-3 py-1 rounded-full">
                      {sale.productIds.length} Selected
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {PRODUCTS.map((product) => {
                      const selected = sale.productIds.includes(product.id);
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => toggleProduct(product.id)}
                          className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                            selected
                              ? "bg-[#FAF7F2] border-brown"
                              : "bg-[#FAF7F2]/50 border-brown/10"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-brown truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted">
                              {formatPrice(product.variants[0].sellingPrice)}
                            </p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                              selected
                                ? "bg-brown text-ivory border-brown"
                                : "border-brown/25 text-transparent"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>
            )}

            {/* ── 5. CUSTOMERS ─────────────────────────────────────────────── */}
            {activeTab === "customers" && (
              <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-serif text-3xl text-brown">
                    Registered Customers
                  </h2>
                  <p className="text-xs text-brown-light mt-1">
                    Customers who signed up or continued with Google.
                  </p>
                </div>

                {accounts.length === 0 ? (
                  <p className="text-sm text-brown-light py-8 text-center">
                    No customer accounts registered yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {accounts.map((acc) => {
                      const accOrders = orders.filter(
                        (o) => o.userEmail === acc.email
                      );
                      const accAddresses = addresses.filter(
                        (a) => a.userEmail === acc.email
                      );
                      return (
                        <div
                          key={acc.id}
                          className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-brown">
                              {acc.name}
                            </p>
                            <p className="text-xs text-muted">
                              {acc.email}
                              {acc.phone ? ` · ${acc.phone}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-brown-light">
                            <span className="bg-[#EFE3CE] text-brown px-3 py-1 rounded-full">
                              {accOrders.length} Orders
                            </span>
                            <span className="bg-[#EFE3CE] text-brown px-3 py-1 rounded-full">
                              {accAddresses.length} Addresses
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── 6. REVIEWS ───────────────────────────────────────────────── */}
            {activeTab === "reviews" && (
              <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="font-serif text-3xl text-brown">
                    Product Reviews Moderation
                  </h2>
                  <p className="text-xs text-brown-light mt-1">
                    Monitor or remove customer-submitted product reviews.
                  </p>
                </div>

                {reviews.length === 0 ? (
                  <p className="text-sm text-brown-light py-8 text-center">
                    No customer reviews submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => {
                      const prod = PRODUCTS.find((p) => p.id === rev.productId);
                      return (
                        <div
                          key={rev.id}
                          className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10 flex items-start justify-between gap-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-brown">
                              {rev.author} · {rev.rating}★{" "}
                              <span className="font-normal text-muted">
                                on {prod?.name || rev.productId} ({rev.date})
                              </span>
                            </p>
                            <p className="text-xs text-brown-light mt-1">
                              {rev.comment}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            className="p-2 rounded-full text-coral hover:bg-[#EFE3CE] transition-colors cursor-pointer"
                            aria-label="Delete review"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── 7. INQUIRIES & COLLABS ───────────────────────────────────── */}
            {activeTab === "inquiries" && (
              <div className="space-y-6">
                <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-4">
                  <h2 className="font-serif text-2xl text-brown">
                    Contact Messages ({contacts.length})
                  </h2>
                  {contacts.length === 0 ? (
                    <p className="text-sm text-brown-light">
                      No contact messages received yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {contacts.map((c) => (
                        <div
                          key={c.id}
                          className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-brown">
                              {c.name} ·{" "}
                              <span className="font-normal text-copper-deep">
                                {c.subject}
                              </span>
                            </p>
                            <span className="text-xs text-muted">{c.date}</span>
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            {c.email} · {c.phone}
                          </p>
                          <p className="text-xs text-brown-light mt-2">
                            {c.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-[#F6F0E6] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-4">
                  <h2 className="font-serif text-2xl text-brown">
                    Creator Collaboration Applications ({collabs.length})
                  </h2>
                  {collabs.length === 0 ? (
                    <p className="text-sm text-brown-light">
                      No collaboration applications yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {collabs.map((col) => (
                        <div
                          key={col.id}
                          className="p-4 rounded-2xl bg-[#FAF7F2] border border-brown/10"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-brown">
                              {col.fullName} ({col.instagramUsername})
                            </p>
                            <span className="text-xs text-muted">{col.date}</span>
                          </div>
                          <p className="text-xs text-muted mt-0.5">
                            {col.email} · {col.phone} · {col.followersCount}{" "}
                            followers · {col.collaborationType}
                          </p>
                          <p className="text-xs text-brown-light mt-2">
                            {col.reason}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
