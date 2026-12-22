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
  Pencil,
  Upload,
  ImageIcon,
  X,
  Plus,
  Tag,
  Truck,
  FileText,
  RefreshCw,
  Film,
  BookOpen,
  Type,
} from "lucide-react";
import { PRODUCTS, CATEGORIES } from "@/lib/constants";
import {
  useSaleStore,
  useAuthStore,
  useReviewStore,
  useInquiryStore,
  useProductAdminStore,
  useCouponStore,
  useShippingStore,
  useJournalStore,
  useSiteContentStore,
  type OrderStatus,
} from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import { getOrderBillingId, downloadOrderInvoice } from "@/lib/invoice";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { hydrateFromAtlas } from "@/components/ui/atlas-sync";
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
  | "media"
  | "journal"
  | "design"
  | "sale"
  | "coupons"
  | "customers"
  | "reviews"
  | "inquiries";

export default function AdminPage() {
  const { sale, updateSale, toggleProduct } = useSaleStore();
  const { orders, accounts, addresses, updateOrderStatus, updateOrderShiprocket } = useAuthStore();
  const { reviews, deleteReview } = useReviewStore();
  const { contacts, collabs } = useInquiryStore();
  const { coupons, addCoupon, toggleCoupon, deleteCoupon } = useCouponStore();
  const { shipping, updateShipping } = useShippingStore();
  const { customPosts, addPost: addJournalPost, deletePost: deleteJournalPost } = useJournalStore();
  const { siteContent, updateSiteContent, resetSiteContent } = useSiteContentStore();
  const [jTitle, setJTitle] = useState("");
  const [jCategory, setJCategory] = useState("Ingredient Education");
  const [jReadTime, setJReadTime] = useState("4 min read");
  const [jExcerpt, setJExcerpt] = useState("");
  const [jContent, setJContent] = useState("");
  const [jImage, setJImage] = useState("");
  const [jSaved, setJSaved] = useState(false);
  const [designSaved, setDesignSaved] = useState(false);
  const [deliveryFeeRs, setDeliveryFeeRs] = useState(String(Math.round((shipping.deliveryFee ?? 4900) / 100)));
  const [freeMinRs, setFreeMinRs] = useState(String(Math.round((shipping.freeDeliveryMin ?? 59900) / 100)));
  const [shippingSaved, setShippingSaved] = useState(false);
  const [shiprocketLoadingId, setShiprocketLoadingId] = useState<string | null>(null);
  const [shiprocketNotice, setShiprocketNotice] = useState<{ id: string; msg: string; err?: boolean } | null>(null);
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPct, setNewCouponPct] = useState("20");
  const [newCouponFor, setNewCouponFor] = useState("");
  const [couponFormError, setCouponFormError] = useState("");
  const {
    overrides,
    customProducts,
    heroImage,
    pageMedia,
    setOverride,
    addProduct,
    deleteProduct,
    restoreProduct,
    setHeroImage,
    setPageMedia,
  } = useProductAdminStore();

  const allAdminProducts = [...customProducts, ...PRODUCTS];

  const [mounted, setMounted] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passError, setPassError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [savedNotice, setSavedNotice] = useState(false);
  const [orderFilter, setOrderFilter] = useState<string>("All");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdError, setNewProdError] = useState("");
  const [uploadingStatus, setUploadingStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleCloudUpload = async (
    file: File,
    type: "image" | "video",
    onSuccess: (url: string) => void
  ) => {
    setUploadError(null);
    setUploadingStatus(`Uploading ${type} to Cloudinary...`);
    try {
      const url = await uploadToCloudinary(file, type);
      onSuccess(url);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Check Cloudinary preset."
      );
    } finally {
      setUploadingStatus(null);
    }
  };
  const [newProd, setNewProd] = useState({
    name: "",
    category: "serum",
    shortDescription: "",
    description: "",
    sellingPrice: "499",
    mrp: "599",
    size: "50ml",
    stock: "50",
    image: "/images/hero-jar.jpg",
    galleryImages: ["/images/hero-jar.jpg", "", "", "", ""] as string[],
    mediaType: "image" as "image" | "video",
    videoUrl: "",
    skinTypes: ["All Skin Types"] as string[],
    isBestseller: true,
  });

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = await res.json();
        if (active && data.authenticated) {
          setUnlocked(true);
          void hydrateFromAtlas();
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
        void hydrateFromAtlas();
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
        <div className="max-w-md mx-auto bg-[#DFC8AC] border border-brown/12 rounded-3xl p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#DFC8AC] flex items-center justify-center mx-auto mb-4">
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
              className="w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown text-center placeholder:text-muted focus:outline-none focus:border-copper-deep disabled:opacity-50"
            />
            {lockoutSeconds > 0 ? (
              <p className="text-xs text-coral bg-[#F8F1E7] border border-coral/30 rounded-xl px-3 py-2">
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
    { id: "products", label: "Products", icon: ShoppingBag, badge: allAdminProducts.filter((p) => !overrides[p.id]?.deleted).length },
    { id: "media", label: "Page Media", icon: Film, badge: Object.keys(pageMedia || {}).length + (heroImage ? 1 : 0) },
    { id: "journal", label: "Skin Journal", icon: BookOpen, badge: customPosts.length },
    { id: "design", label: "Texts & Fonts", icon: Type },
    { id: "sale", label: "Sale & Popup", icon: Sparkles },
    { id: "coupons", label: "Coupons", icon: Tag, badge: coupons.length },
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#DFC8AC] text-brown text-xs uppercase tracking-[0.12em] hover:bg-[#B58454] transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              View Sale Page
              <ExternalLink className="w-3 h-3" />
            </Link>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-brown/20 text-brown text-xs uppercase tracking-[0.12em] hover:bg-[#DFC8AC] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Lock Admin
            </button>
          </div>
        </AnimateOnScroll>

        <div className="grid lg:grid-cols-[240px_1fr] gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-3 space-y-1">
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
                      : "text-brown-light hover:bg-[#DFC8AC]/60 hover:text-brown"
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
                          ? "bg-[#F8F1E7]/20 text-ivory"
                          : "bg-[#DFC8AC] text-brown"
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
                      className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-5"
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
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6">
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
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex flex-wrap items-center justify-between gap-4"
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
                            <span className="text-[10px] font-mono uppercase tracking-[0.14em] bg-[#DFC8AC] text-brown px-3 py-1 rounded-full">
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
              <div className="space-y-6">
                {/* Delivery Charge & Free Shipping Settings */}
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-copper-deep font-semibold">
                        <Truck className="w-3.5 h-3.5" /> Delivery &amp; Free Shipping Rules
                      </p>
                      <h3 className="font-serif text-2xl text-brown mt-0.5">
                        Shipping Charge Settings
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-end gap-3">
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-[0.12em] text-brown-light mb-1">
                          Delivery Charge (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={deliveryFeeRs}
                          onChange={(e) => setDeliveryFeeRs(e.target.value)}
                          className="w-28 px-3.5 py-2 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase tracking-[0.12em] text-brown-light mb-1">
                          Free Delivery Above (₹)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={freeMinRs}
                          onChange={(e) => setFreeMinRs(e.target.value)}
                          className="w-32 px-3.5 py-2 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const feePaise = Math.max(0, Math.round((Number(deliveryFeeRs) || 0) * 100));
                          const minPaise = Math.max(0, Math.round((Number(freeMinRs) || 0) * 100));
                          updateShipping({ deliveryFee: feePaise, freeDeliveryMin: minPaise });
                          setShippingSaved(true);
                          setTimeout(() => setShippingSaved(false), 2000);
                        }}
                        className="btn-pill bg-brown text-ivory px-5 py-2.5 text-xs uppercase tracking-[0.12em]"
                      >
                        {shippingSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Saved
                          </>
                        ) : (
                          "Save Delivery Rule"
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-3xl text-brown">
                        Orders &amp; Fulfillment
                      </h2>
                      <p className="text-xs text-brown-light mt-1">
                        Track customer orders, push to Shiprocket, and download invoices.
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
                              : "bg-[#F8F1E7] text-brown-light border border-brown/12 hover:text-brown"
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
                      {filteredOrders.map((order) => {
                        const billingId = getOrderBillingId(order);
                        const isSrLoading = shiprocketLoadingId === order.id;

                        const handleShiprocketAction = async (action: "push_order" | "sync_tracking") => {
                          setShiprocketLoadingId(order.id);
                          setShiprocketNotice(null);
                          try {
                            const res = await fetch("/api/shiprocket", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action, orderId: order.id }),
                            });
                            const data = await res.json();
                            if (!res.ok || !data.ok) {
                              setShiprocketNotice({
                                id: order.id,
                                msg: data.error || "Shiprocket error",
                                err: true,
                              });
                            } else {
                              if (data.patch) updateOrderShiprocket(order.id, data.patch);
                              setShiprocketNotice({
                                id: order.id,
                                msg:
                                  action === "push_order"
                                    ? "Order sent to Shiprocket!"
                                    : `Tracking synced: ${data.rawStatus || data.patch?.status || "Updated"}`,
                              });
                            }
                          } catch {
                            setShiprocketNotice({
                              id: order.id,
                              msg: "Network error calling Shiprocket",
                              err: true,
                            });
                          } finally {
                            setShiprocketLoadingId(null);
                          }
                        };

                        return (
                          <div
                            key={order.id}
                            className="p-5 rounded-2xl bg-[#F8F1E7] border border-brown/12 space-y-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-semibold text-sm text-brown">
                                    {order.id}
                                  </span>
                                  <span className="text-[10px] font-mono bg-[#DFC8AC] text-brown px-2 py-0.5 rounded-full">
                                    {billingId}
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

                              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <span className="text-base font-semibold text-brown">
                                  {formatPrice(order.total)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => downloadOrderInvoice(order)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-brown/15 text-[11px] font-medium text-brown hover:border-brown cursor-pointer"
                                >
                                  <FileText className="w-3 h-3" /> Invoice
                                </button>
                                <select
                                  value={order.status}
                                  onChange={(e) =>
                                    updateOrderStatus(
                                      order.id,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  className="px-3.5 py-2 rounded-full bg-[#DFC8AC] border border-brown/15 text-xs font-medium text-brown focus:outline-none cursor-pointer"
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
                                    className="text-xs bg-[#DFC8AC] border border-brown/10 px-3 py-1 rounded-full text-brown"
                                  >
                                    {item.name} ({item.size}) × {item.quantity}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Shiprocket Controls */}
                            <div className="pt-2 border-t border-brown/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-2 text-brown-light">
                                <Truck className="w-3.5 h-3.5 text-copper-deep" />
                                {order.shiprocketShipmentId || order.awbCode ? (
                                  <span>
                                    Shiprocket: <strong>#{order.shiprocketOrderId}</strong>
                                    {order.awbCode ? ` · AWB: ${order.awbCode}` : ""}
                                    {order.courierName ? ` (${order.courierName})` : ""}
                                  </span>
                                ) : (
                                  <span>Not pushed to Shiprocket yet</span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {!order.shiprocketShipmentId ? (
                                  <button
                                    type="button"
                                    disabled={isSrLoading}
                                    onClick={() => handleShiprocketAction("push_order")}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brown text-ivory text-[11px] font-medium hover:bg-copper-deep disabled:opacity-50 cursor-pointer"
                                  >
                                    <Truck className="w-3 h-3" />
                                    {isSrLoading ? "Sending..." : "Send to Shiprocket"}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isSrLoading}
                                    onClick={() => handleShiprocketAction("sync_tracking")}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DFC8AC] text-brown text-[11px] font-medium hover:bg-sand disabled:opacity-50 cursor-pointer"
                                  >
                                    <RefreshCw className={`w-3 h-3 ${isSrLoading ? "animate-spin" : ""}`} />
                                    Sync Live Tracking
                                  </button>
                                )}
                              </div>
                            </div>

                            {shiprocketNotice?.id === order.id && (
                              <p
                                className={`text-xs px-3 py-1.5 rounded-xl ${
                                  shiprocketNotice.err
                                    ? "bg-rose-100 text-rose-800"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {shiprocketNotice.msg}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 3. PRODUCTS & IMAGES ─────────────────────────────────────── */}
            {activeTab === "products" && (
              <div className="space-y-6">
                {uploadingStatus && (
                  <div className="px-5 py-3 rounded-2xl bg-brown text-ivory text-xs font-mono uppercase tracking-[0.14em]">
                    {uploadingStatus}
                  </div>
                )}
                {uploadError && (
                  <div className="px-5 py-3 rounded-2xl bg-[#F8F1E7] border border-coral/40 text-coral text-xs">
                    {uploadError}
                  </div>
                )}

                {/* Homepage Hero Image / Video Manager */}
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <h2 className="font-serif text-2xl text-brown flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-copper-deep" />
                        Homepage Hero Image / Video
                      </h2>
                      <p className="text-xs text-brown-light mt-1">
                        Upload a looping hero video (.mp4/.webm) or photo for the homepage hero section.
                      </p>
                    </div>
                    {heroImage && (
                      <button
                        type="button"
                        onClick={() => setHeroImage(null)}
                        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-brown hover:text-copper-deep cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Default
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {heroImage &&
                    (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(heroImage) ||
                      heroImage.includes("/video/upload/") ||
                      heroImage.startsWith("data:video")) ? (
                      <video
                        src={heroImage}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-32 h-20 object-cover rounded-2xl border border-brown/15 shrink-0"
                      />
                    ) : (
                      <img
                        src={heroImage || "/images/hero-hair.jpg"}
                        alt="Homepage Hero Preview"
                        className="w-32 h-20 object-cover rounded-2xl border border-brown/15 shrink-0"
                      />
                    )}
                    <div className="flex-1 w-full space-y-2.5">
                      <input
                        type="text"
                        value={heroImage || ""}
                        onChange={(e) => setHeroImage(e.target.value || null)}
                        placeholder="Paste video/image URL or /images/hero-hair.jpg"
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-xs text-brown focus:outline-none focus:border-copper-deep"
                      />
                      <div className="flex flex-wrap gap-2.5">
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brown text-ivory text-xs uppercase tracking-[0.12em] cursor-pointer hover:bg-[#332722] transition-colors">
                          <Upload className="w-3.5 h-3.5" />
                          Upload Video / Photo
                          <input
                            type="file"
                            accept="image/*,video/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const mediaType = file.type.startsWith("video/") ? "video" : "image";
                              void handleCloudUpload(file, mediaType, (url) => {
                                setHeroImage(url);
                              });
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Products List with Add New, Edit, Image Change & Delete */}
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-3xl text-brown">
                        Products, Images &amp; Inventory
                      </h2>
                      <p className="text-xs text-brown-light mt-1">
                        Add new products, edit details, upload/change images, or delete products.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNewProdError("");
                        setShowAddProduct((prev) => !prev);
                      }}
                      className="btn-pill bg-brown text-ivory text-xs uppercase tracking-[0.12em] shrink-0"
                    >
                      {showAddProduct ? (
                        <>
                          <X className="w-3.5 h-3.5" /> Cancel
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Add New Product
                        </>
                      )}
                    </button>
                  </div>

                  {/* Add New Product Form */}
                  {showAddProduct && (
                    <div className="p-5 sm:p-6 rounded-2xl bg-[#F8F1E7] border border-brown/15 space-y-4">
                      <h3 className="font-serif text-2xl text-brown">
                        Create New Product
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                            Product Name *
                          </label>
                          <input
                            type="text"
                            value={newProd.name}
                            onChange={(e) => {
                              setNewProd({ ...newProd, name: e.target.value });
                              if (newProdError) setNewProdError("");
                            }}
                            placeholder="e.g. Vitamin C Glow Drops"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                            Category
                          </label>
                          <select
                            value={newProd.category}
                            onChange={(e) =>
                              setNewProd({ ...newProd, category: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat.slug} value={cat.slug}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                            Short Description *
                          </label>
                          <input
                            type="text"
                            value={newProd.shortDescription}
                            onChange={(e) => {
                              setNewProd({
                                ...newProd,
                                shortDescription: e.target.value,
                              });
                              if (newProdError) setNewProdError("");
                            }}
                            placeholder="e.g. Brightening serum for daily glow"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                          />
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                              Price (₹)
                            </label>
                            <input
                              type="number"
                              value={newProd.sellingPrice}
                              onChange={(e) =>
                                setNewProd({ ...newProd, sellingPrice: e.target.value })
                              }
                              className="w-full px-2.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                              MRP (₹)
                            </label>
                            <input
                              type="number"
                              value={newProd.mrp}
                              onChange={(e) =>
                                setNewProd({ ...newProd, mrp: e.target.value })
                              }
                              className="w-full px-2.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                              Size
                            </label>
                            <input
                              type="text"
                              value={newProd.size}
                              onChange={(e) =>
                                setNewProd({ ...newProd, size: e.target.value })
                              }
                              className="w-full px-2.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                              Stock
                            </label>
                            <input
                              type="number"
                              value={newProd.stock}
                              onChange={(e) =>
                                setNewProd({ ...newProd, stock: e.target.value })
                              }
                              className="w-full px-2.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                            Skin Types
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {[
                              "All Skin Types",
                              "Dry Skin",
                              "Oily Skin",
                              "Combination Skin",
                              "Sensitive Skin",
                              "Normal Skin",
                              "Acne-Prone Skin",
                              "Dull Skin",
                            ].map((st) => {
                              const active = newProd.skinTypes.includes(st);
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() =>
                                    setNewProd((prev) => ({
                                      ...prev,
                                      skinTypes: active
                                        ? prev.skinTypes.filter((x) => x !== st)
                                        : [...prev.skinTypes, st],
                                    }))
                                  }
                                  className={`px-3 py-1.5 rounded-full text-[11px] transition-colors cursor-pointer ${
                                    active
                                      ? "bg-brown text-ivory"
                                      : "bg-[#DFC8AC]/70 text-brown-light"
                                  }`}
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="sm:col-span-2 space-y-3 pt-2 border-t border-brown/12">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light">
                              Card Display Mode (Slider &amp; Shop)
                            </label>
                            <div className="inline-flex rounded-full bg-[#DFC8AC] p-1">
                              {(["image", "video"] as const).map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => setNewProd({ ...newProd, mediaType: m })}
                                  className={`px-3.5 py-1 rounded-full text-[11px] uppercase tracking-[0.1em] cursor-pointer transition-colors ${
                                    newProd.mediaType === m
                                      ? "bg-brown text-ivory"
                                      : "text-brown-light"
                                  }`}
                                >
                                  {m === "image" ? "Photo" : "Video"}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                              Product Video (MP4/WebM URL or Upload)
                            </label>
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={newProd.videoUrl}
                                onChange={(e) =>
                                  setNewProd({ ...newProd, videoUrl: e.target.value })
                                }
                                placeholder="https://.../product.mp4 or upload"
                                className="flex-1 min-w-[180px] px-3.5 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                              />
                              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brown text-ivory text-[11px] uppercase tracking-[0.1em] cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                Upload Video
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,video/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    void handleCloudUpload(file, "video", (url) => {
                                      setNewProd((prev) => ({
                                        ...prev,
                                        videoUrl: url,
                                        mediaType: "video",
                                      }));
                                    });
                                  }}
                                />
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                              Product Photos (Up to 5 Photos)
                            </label>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                              {newProd.galleryImages.map((imgVal, slotIdx) => (
                                <div key={slotIdx} className="flex items-center gap-2">
                                  <img
                                    src={imgVal || "/images/hero-jar.jpg"}
                                    alt={`Photo ${slotIdx + 1}`}
                                    className="w-9 h-9 rounded-lg object-cover border border-brown/15 shrink-0"
                                  />
                                  <input
                                    type="text"
                                    value={imgVal}
                                    onChange={(e) => {
                                      const next = [...newProd.galleryImages];
                                      next[slotIdx] = e.target.value;
                                      setNewProd({
                                        ...newProd,
                                        galleryImages: next,
                                        image: next[0] || "/images/hero-jar.jpg",
                                      });
                                    }}
                                    placeholder={`Photo ${slotIdx + 1} URL`}
                                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-[11px] text-brown"
                                  />
                                  <label className="px-2.5 py-1.5 rounded-xl bg-brown text-ivory text-[10px] uppercase cursor-pointer shrink-0">
                                    Up
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        void handleCloudUpload(file, "image", (url) => {
                                          setNewProd((prev) => {
                                            const next = [...prev.galleryImages];
                                            next[slotIdx] = url;
                                            return {
                                              ...prev,
                                              galleryImages: next,
                                              image: next[0] || "/images/hero-jar.jpg",
                                            };
                                          });
                                        });
                                      }}
                                    />
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <label className="inline-flex items-center gap-2 text-xs text-brown cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newProd.isBestseller}
                            onChange={(e) =>
                              setNewProd({
                                ...newProd,
                                isBestseller: e.target.checked,
                              })
                            }
                            className="rounded accent-[#704D3D]"
                          />
                          Feature in Bestsellers
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            if (!newProd.name.trim()) {
                              setNewProdError("Please enter a product name.");
                              return;
                            }
                            if (!newProd.shortDescription.trim()) {
                              setNewProdError("Please enter a short description.");
                              return;
                            }
                            const sp = Math.max(1, Number(newProd.sellingPrice) || 499) * 100;
                            const mrp = Math.max(sp, (Number(newProd.mrp) || 599) * 100);
                            addProduct({
                              name: newProd.name,
                              category: newProd.category,
                              shortDescription: newProd.shortDescription,
                              description: newProd.description,
                              sellingPrice: sp,
                              mrp,
                              size: newProd.size,
                              stock: Math.max(0, Number(newProd.stock) || 50),
                              image: newProd.image,
                              galleryImages: newProd.galleryImages.filter(Boolean),
                              mediaType: newProd.mediaType,
                              videoUrl: newProd.videoUrl,
                              skinTypes: newProd.skinTypes,
                              isBestseller: newProd.isBestseller,
                            });
                            setNewProd({
                              name: "",
                              category: "serum",
                              shortDescription: "",
                              description: "",
                              sellingPrice: "499",
                              mrp: "599",
                              size: "50ml",
                              stock: "50",
                              image: "/images/hero-jar.jpg",
                              galleryImages: ["/images/hero-jar.jpg", "", "", "", ""],
                              mediaType: "image",
                              videoUrl: "",
                              skinTypes: ["All Skin Types"],
                              isBestseller: true,
                            });
                            setNewProdError("");
                            setShowAddProduct(false);
                          }}
                          className="btn-pill bg-brown text-ivory text-xs uppercase tracking-[0.12em]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Save &amp; Add Product
                        </button>
                      </div>
                      {newProdError && (
                        <p className="text-xs text-coral">{newProdError}</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-3">
                    {allAdminProducts.filter((p) => !overrides[p.id]?.deleted).map((product) => {
                      const ov = overrides[product.id] || {};
                      const currentName = ov.name ?? product.name;
                      const currentDesc = ov.shortDescription ?? product.shortDescription;
                      const currentPrice = ov.sellingPrice ?? product.variants[0].sellingPrice;
                      const currentMrp = ov.mrp ?? product.variants[0].mrp;
                      const currentStock = ov.stock ?? product.variants[0].stock;
                      const isBest = ov.isBestseller ?? product.isBestseller;
                      const defaultThumb =
                        product.images[0] && (product.images[0].startsWith("data:") || product.images[0].startsWith("http") || product.id.startsWith("prod_custom_"))
                          ? product.images[0]
                          : product.slug === "sunscreen-spray"
                            ? "/images/products/sunscreen-spray.jpg"
                            : "/images/hero-jar.jpg";
                      const currentImage = ov.image || defaultThumb;
                      const isEditing = editingProductId === product.id;

                      const currentMediaType =
                        ov.mediaType ??
                        (("mediaType" in product ? product.mediaType : undefined) || "image");
                      const currentVideoUrl =
                        ov.videoUrl ??
                        (("videoUrl" in product ? product.videoUrl : undefined) || "");
                      const baseGallery = ov.galleryImages?.length
                        ? ov.galleryImages
                        : [currentImage];
                      const gallerySlots = [0, 1, 2, 3, 4].map(
                        (idx) => baseGallery[idx] || ""
                      );

                      return (
                        <div
                          key={product.id}
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/12 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              {currentMediaType === "video" && currentVideoUrl ? (
                                <video
                                  src={currentVideoUrl}
                                  autoPlay
                                  loop
                                  muted
                                  playsInline
                                  className="w-14 h-14 rounded-xl object-cover border border-brown/12 shrink-0 bg-[#DFC8AC]"
                                />
                              ) : (
                                <img
                                  src={currentImage}
                                  alt={currentName}
                                  className="w-14 h-14 rounded-xl object-cover border border-brown/12 shrink-0 bg-[#DFC8AC]"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-brown truncate">
                                  {currentName}
                                </p>
                                <p className="text-xs text-muted truncate">
                                  {formatPrice(currentPrice)} · Stock: {currentStock} ·{" "}
                                  {currentMediaType === "video" ? "Video Mode" : `${baseGallery.filter(Boolean).length} Photo(s)`}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setOverride(product.id, { isBestseller: !isBest })
                                }
                                className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.1em] cursor-pointer transition-colors ${
                                  isBest
                                    ? "bg-brown text-ivory"
                                    : "bg-[#DFC8AC] text-brown-light"
                                }`}
                              >
                                {isBest ? "Bestseller ★" : "Standard"}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setEditingProductId(isEditing ? null : product.id)
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#DFC8AC] text-brown text-[11px] uppercase tracking-[0.1em] hover:bg-[#B58454] transition-colors cursor-pointer"
                              >
                                {isEditing ? (
                                  <>
                                    <X className="w-3.5 h-3.5" /> Close
                                  </>
                                ) : (
                                  <>
                                    <Pencil className="w-3.5 h-3.5" /> Edit / Image
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) setEditingProductId(null);
                                  deleteProduct(product.id);
                                }}
                                aria-label={`Delete ${currentName}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F8F1E7] border border-coral/40 text-coral text-[11px] uppercase tracking-[0.1em] hover:bg-coral hover:text-ivory transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>

                          {/* Expanded Edit & Image Panel */}
                          {isEditing && (
                            <div className="pt-4 border-t border-brown/12 grid sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                  Product Name
                                </label>
                                <input
                                  type="text"
                                  value={currentName}
                                  onChange={(e) =>
                                    setOverride(product.id, { name: e.target.value })
                                  }
                                  className="w-full px-3.5 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                  Short Description
                                </label>
                                <input
                                  type="text"
                                  value={currentDesc}
                                  onChange={(e) =>
                                    setOverride(product.id, {
                                      shortDescription: e.target.value,
                                    })
                                  }
                                  className="w-full px-3.5 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                />
                              </div>

                              <div className="grid grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                    Price (₹)
                                  </label>
                                  <input
                                    type="number"
                                    value={Math.round(currentPrice / 100)}
                                    onChange={(e) =>
                                      setOverride(product.id, {
                                        sellingPrice:
                                          Math.max(0, Number(e.target.value)) * 100,
                                      })
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                    MRP (₹)
                                  </label>
                                  <input
                                    type="number"
                                    value={Math.round(currentMrp / 100)}
                                    onChange={(e) =>
                                      setOverride(product.id, {
                                        mrp: Math.max(0, Number(e.target.value)) * 100,
                                      })
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                    Stock
                                  </label>
                                  <input
                                    type="number"
                                    value={currentStock}
                                    onChange={(e) =>
                                      setOverride(product.id, {
                                        stock: Math.max(0, Number(e.target.value)),
                                      })
                                    }
                                    className="w-full px-3 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                  />
                                </div>
                              </div>

                              {/* Display Mode: Photo vs Video + Video Upload + 5-Photo Gallery */}
                              <div className="sm:col-span-2 pt-3 border-t border-brown/10 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div>
                                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light">
                                      Slider &amp; Card Display Mode
                                    </label>
                                    <p className="text-[11px] text-muted">
                                      Choose whether this product shows Photo or plays Video in the slider.
                                    </p>
                                  </div>
                                  <div className="inline-flex rounded-full bg-[#DFC8AC] p-1">
                                    {(["image", "video"] as const).map((m) => (
                                      <button
                                        key={m}
                                        type="button"
                                        onClick={() =>
                                          setOverride(product.id, { mediaType: m })
                                        }
                                        className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                                          currentMediaType === m
                                            ? "bg-brown text-ivory font-medium"
                                            : "text-brown-light"
                                        }`}
                                      >
                                        {m === "image" ? "Photo Mode" : "Video Mode"}
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Video Input */}
                                <div>
                                  <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                                    Product Video (MP4/WebM URL or Upload)
                                  </label>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="text"
                                      value={currentVideoUrl}
                                      onChange={(e) =>
                                        setOverride(product.id, {
                                          videoUrl: e.target.value || undefined,
                                        })
                                      }
                                      placeholder="https://.../product.mp4 or upload"
                                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                                    />
                                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brown text-ivory text-[11px] uppercase tracking-[0.1em] cursor-pointer shrink-0">
                                      <Upload className="w-3.5 h-3.5" />
                                      Upload Video
                                      <input
                                        type="file"
                                        accept="video/mp4,video/webm,video/*"
                                        className="hidden"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          void handleCloudUpload(file, "video", (url) => {
                                            setOverride(product.id, {
                                              videoUrl: url,
                                              mediaType: "video",
                                            });
                                          });
                                        }}
                                      />
                                    </label>
                                  </div>
                                </div>

                                {/* 5-Photo Gallery Slots */}
                                <div>
                                  <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                                    Product Photos (Up to 5 Photos)
                                  </label>
                                  <div className="grid sm:grid-cols-2 gap-2.5">
                                    {gallerySlots.map((slotUrl, slotIdx) => (
                                      <div
                                        key={slotIdx}
                                        className="flex items-center gap-2 bg-[#DFC8AC]/30 p-2 rounded-xl border border-brown/10"
                                      >
                                        <img
                                          src={slotUrl || currentImage}
                                          alt={`Slot ${slotIdx + 1}`}
                                          className="w-9 h-9 rounded-lg object-cover border border-brown/15 shrink-0"
                                        />
                                        <input
                                          type="text"
                                          value={slotUrl}
                                          onChange={(e) => {
                                            const next = [...gallerySlots];
                                            next[slotIdx] = e.target.value;
                                            const cleaned = next.filter(Boolean);
                                            setOverride(product.id, {
                                              galleryImages: next,
                                              image: cleaned[0] || undefined,
                                            });
                                          }}
                                          placeholder={`Photo ${slotIdx + 1} URL`}
                                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#F8F1E7] border border-brown/12 text-[11px] text-brown"
                                        />
                                        <label className="px-2.5 py-1.5 rounded-lg bg-brown text-ivory text-[10px] uppercase cursor-pointer shrink-0">
                                          Up
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              const file = e.target.files?.[0];
                                              if (!file) return;
                                              void handleCloudUpload(file, "image", (url) => {
                                                const next = [...gallerySlots];
                                                next[slotIdx] = url;
                                                const cleaned = next.filter(Boolean);
                                                setOverride(product.id, {
                                                  galleryImages: next,
                                                  image: cleaned[0] || undefined,
                                                });
                                              });
                                            }}
                                          />
                                        </label>
                                        {slotUrl && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const next = [...gallerySlots];
                                              next[slotIdx] = "";
                                              const cleaned = next.filter(Boolean);
                                              setOverride(product.id, {
                                                galleryImages: next,
                                                image: cleaned[0] || undefined,
                                              });
                                            }}
                                            className="p-1 text-coral hover:text-brown cursor-pointer"
                                            aria-label={`Clear photo ${slotIdx + 1}`}
                                          >
                                            <X className="w-3.5 h-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Deleted Products Restore Section */}
                  {PRODUCTS.some((p) => overrides[p.id]?.deleted) && (
                    <div className="pt-4 border-t border-brown/12">
                      <p className="text-xs font-mono uppercase tracking-[0.14em] text-muted mb-3">
                        Deleted Products (Click to Restore)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {PRODUCTS.filter((p) => overrides[p.id]?.deleted).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => restoreProduct(p.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8F1E7] border border-brown/15 text-xs text-brown hover:bg-[#B58454] transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Restore {overrides[p.id]?.name ?? p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 3.5. PAGE MEDIA (VIDEO / PHOTO PER PAGE) ────────────────── */}
            {activeTab === "media" && (
              <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-serif text-3xl text-brown flex items-center gap-2.5">
                    <Film className="w-6 h-6 text-copper-deep" />
                    Page-Wise Hero Video &amp; Photo Manager
                  </h2>
                  <p className="text-xs text-brown-light mt-1">
                    Set a custom looping video (.mp4 / .webm) or photo separately for every page banner across the site.
                  </p>
                </div>

                {uploadingStatus && (
                  <p className="text-xs font-mono text-copper-deep bg-[#F8F1E7] px-4 py-2 rounded-full inline-block">
                    {uploadingStatus}
                  </p>
                )}
                {uploadError && (
                  <p className="text-xs text-rose-700 bg-rose-100 px-4 py-2 rounded-xl">
                    {uploadError}
                  </p>
                )}

                <div className="grid md:grid-cols-2 gap-5">
                  {[
                    { key: "__home__", label: "Homepage Hero", fallback: "/images/hero-hair.jpg", isHome: true },
                    { key: "shop", label: "Shop (Turtle Collection)", fallback: "/images/macro-skin.jpg", isHome: false },
                    { key: "bestsellers", label: "Bestsellers Page", fallback: "/images/hero-jar.jpg", isHome: false },
                    { key: "routines", label: "Routines Page", fallback: "/images/hand-jar.jpg", isHome: false },
                    { key: "skinType", label: "Skin Type Page", fallback: "/images/macro-skin.jpg", isHome: false },
                    { key: "journal", label: "Skin Journal Page", fallback: "/images/macro-skin.jpg", isHome: false },
                    { key: "collaborate", label: "Collaborate Page", fallback: "/images/skin-motion.jpg", isHome: false },
                    { key: "contact", label: "Contact Page", fallback: "/images/hand-jar.jpg", isHome: false },
                  ].map((slot) => {
                    const currentVal = slot.isHome
                      ? heroImage || ""
                      : (pageMedia?.[slot.key] || "");
                    const previewSrc = currentVal || slot.fallback;
                    const isVid =
                      /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(previewSrc) ||
                      previewSrc.includes("/video/upload/") ||
                      previewSrc.startsWith("data:video");

                    const updateSlot = (val: string | null) => {
                      if (slot.isHome) {
                        setHeroImage(val);
                      } else {
                        setPageMedia(slot.key, val);
                      }
                    };

                    return (
                      <div
                        key={slot.key}
                        className="p-5 rounded-2xl bg-[#F8F1E7] border border-brown/12 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-brown">
                              {slot.label}
                            </p>
                            <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-muted">
                              {currentVal ? (isVid ? "Custom Video Active" : "Custom Photo Active") : "Using Default Image"}
                            </p>
                          </div>
                          {currentVal && (
                            <button
                              type="button"
                              onClick={() => updateSlot(null)}
                              className="inline-flex items-center gap-1 text-[11px] text-rose-700 hover:text-rose-900 font-medium cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" /> Reset
                            </button>
                          )}
                        </div>

                        <div className="relative h-32 w-full rounded-xl overflow-hidden border border-brown/15 bg-black/5">
                          {isVid ? (
                            <video
                              key={previewSrc}
                              src={previewSrc}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={previewSrc}
                              alt={slot.label}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-brown text-ivory text-xs font-medium cursor-pointer hover:bg-copper-deep transition-colors shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            Upload Video / Photo
                            <input
                              type="file"
                              accept="image/*,video/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const mediaType = file.type.startsWith("video/") ? "video" : "image";
                                void handleCloudUpload(file, mediaType, (url) => {
                                  updateSlot(url);
                                });
                              }}
                            />
                          </label>
                          <input
                            type="text"
                            placeholder="Or paste .mp4 / image URL..."
                            value={currentVal}
                            onChange={(e) => updateSlot(e.target.value || null)}
                            className="flex-1 px-3.5 py-2 rounded-full bg-white border border-brown/15 text-xs text-brown focus:outline-none focus:border-copper-deep"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── 3.6. CUSTOM SKIN JOURNAL ────────────────────────────────── */}
            {activeTab === "journal" && (
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!jTitle.trim() || !jExcerpt.trim()) return;
                    addJournalPost({
                      title: jTitle,
                      category: jCategory,
                      readTime: jReadTime,
                      excerpt: jExcerpt,
                      content: jContent || jExcerpt,
                      image: jImage,
                    });
                    setJTitle("");
                    setJExcerpt("");
                    setJContent("");
                    setJImage("");
                    setJSaved(true);
                    setTimeout(() => setJSaved(false), 2500);
                  }}
                  className="lg:col-span-6 bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 space-y-4"
                >
                  <div>
                    <h2 className="font-serif text-3xl text-brown">
                      Write Custom Skin Journal
                    </h2>
                    <p className="text-xs text-brown-light mt-1">
                      Publish your own skincare articles directly to the Skin Journal page &amp; homepage.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Article Title *
                    </label>
                    <input
                      required
                      value={jTitle}
                      onChange={(e) => setJTitle(e.target.value)}
                      placeholder="e.g. Why Your Barrier Needs Ceramides Every Night"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        Category
                      </label>
                      <input
                        value={jCategory}
                        onChange={(e) => setJCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        Read Time
                      </label>
                      <input
                        value={jReadTime}
                        onChange={(e) => setJReadTime(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Cover Image (Optional)
                    </label>
                    <div className="flex gap-2">
                      <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brown text-ivory text-xs cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        Upload
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleCloudUpload(f, "image", (url) => setJImage(url));
                          }}
                        />
                      </label>
                      <input
                        value={jImage}
                        onChange={(e) => setJImage(e.target.value)}
                        placeholder="Or paste image URL..."
                        className="flex-1 px-3.5 py-2 rounded-full bg-[#F8F1E7] border border-brown/15 text-xs text-brown"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Short Excerpt *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={jExcerpt}
                      onChange={(e) => setJExcerpt(e.target.value)}
                      placeholder="1-2 lines summary shown on cards..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Full Article Body
                    </label>
                    <textarea
                      rows={5}
                      value={jContent}
                      onChange={(e) => setJContent(e.target.value)}
                      placeholder="Write your full article paragraphs here..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-pill bg-brown text-ivory w-full py-3.5 text-xs uppercase tracking-[0.14em]"
                  >
                    {jSaved ? (
                      <>
                        <Check className="w-4 h-4" /> Article Published!
                      </>
                    ) : (
                      "Publish Journal Article"
                    )}
                  </button>
                </form>

                <div className="lg:col-span-6 bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl text-brown">
                      Custom Articles ({customPosts.length})
                    </h3>
                    <Link
                      href="/journal"
                      className="text-xs text-copper-deep hover:text-brown underline"
                    >
                      View Journal Page →
                    </Link>
                  </div>

                  {customPosts.length === 0 ? (
                    <p className="text-sm text-brown-light py-8 text-center">
                      No custom articles yet. Write your first Skin Journal post on the left!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {customPosts.map((post) => (
                        <div
                          key={post.id}
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-copper-deep">
                              {post.category} · {post.readTime}
                            </p>
                            <p className="text-sm font-semibold text-brown mt-0.5">
                              {post.title}
                            </p>
                            <p className="text-xs text-brown-light line-clamp-2 mt-1">
                              {post.excerpt}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteJournalPost(post.id)}
                            className="p-2 rounded-full text-rose-700 hover:bg-rose-100 shrink-0 cursor-pointer"
                            aria-label="Delete journal post"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 3.7. SITE TEXTS & FONTS ─────────────────────────────────── */}
            {activeTab === "design" && (
              <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-3xl text-brown flex items-center gap-2.5">
                      <Type className="w-6 h-6 text-copper-deep" />
                      Site Texts &amp; Fonts Editor
                    </h2>
                    <p className="text-xs text-brown-light mt-1">
                      Customize website heading/body fonts and edit main storefront texts live.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetSiteContent();
                      setDesignSaved(true);
                      setTimeout(() => setDesignSaved(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F1E7] border border-brown/15 text-xs text-brown hover:border-brown cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                  </button>
                </div>

                {/* Font Selectors */}
                <div className="grid sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-[#F8F1E7] border border-brown/12">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Heading / Display Font
                    </label>
                    <select
                      value={siteContent.headingFont}
                      onChange={(e) => {
                        updateSiteContent({ headingFont: e.target.value });
                        setDesignSaved(true);
                        setTimeout(() => setDesignSaved(false), 2000);
                      }}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brown/15 text-sm text-brown"
                    >
                      <option value="Fraunces">Fraunces (Editorial Serif)</option>
                      <option value="Playfair Display">Playfair Display (Luxury Serif)</option>
                      <option value="Cormorant Garamond">Cormorant Garamond (Classic Serif)</option>
                      <option value="DM Serif Display">DM Serif Display (Bold Editorial)</option>
                      <option value="Cinzel Decorative">Cinzel Decorative (Royal Display)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                      Body / UI Font
                    </label>
                    <select
                      value={siteContent.bodyFont}
                      onChange={(e) => {
                        updateSiteContent({ bodyFont: e.target.value });
                        setDesignSaved(true);
                        setTimeout(() => setDesignSaved(false), 2000);
                      }}
                      className="w-full px-4 py-2.5 rounded-2xl bg-white border border-brown/15 text-sm text-brown"
                    >
                      <option value="Nunito Sans">Nunito Sans (Clean &amp; Friendly)</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Geometric)</option>
                      <option value="Bricolage Grotesque">Bricolage Grotesque (Gen-Z Editorial)</option>
                      <option value="Inter">Inter (Crisp Minimal)</option>
                    </select>
                  </div>
                </div>

                {/* Editable Texts */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { key: "heroEyebrow", label: "Hero Eyebrow" },
                    { key: "heroCta", label: "Hero Button Text" },
                    { key: "heroTitleLine1", label: "Hero Title Line 1" },
                    { key: "heroTitleLine2", label: "Hero Title Line 2" },
                    { key: "bestsellersHeading", label: "Collection Section Heading" },
                    { key: "routinesHeading", label: "Routines Section Heading" },
                    { key: "journalHeading", label: "Skin Journal Heading" },
                    { key: "reviewsHeading", label: "Reviews Section Heading" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        {field.label}
                      </label>
                      <input
                        value={siteContent[field.key as keyof typeof siteContent]}
                        onChange={(e) =>
                          updateSiteContent({ [field.key]: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={siteContent.heroSubtitle}
                      onChange={(e) =>
                        updateSiteContent({ heroSubtitle: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                      Footer Brand Tagline
                    </label>
                    <input
                      value={siteContent.footerTagline}
                      onChange={(e) =>
                        updateSiteContent({ footerTagline: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>
                </div>

                {designSaved && (
                  <p className="text-xs font-mono text-emerald-800 bg-emerald-100 px-4 py-2 rounded-full inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" /> Saved &amp; applied live to site!
                  </p>
                )}
              </div>
            )}

            {/* ── 4. SALE & POPUP ──────────────────────────────────────────── */}
            {activeTab === "sale" && (
              <form
                onSubmit={handleSaveSale}
                className="grid lg:grid-cols-12 gap-6 items-start"
              >
                <div className="lg:col-span-6 bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 space-y-5">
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
                          : "bg-[#F8F1E7] text-brown-light border-brown/15"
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
                          : "bg-[#F8F1E7] text-brown-light border-brown/15"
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
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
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
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1.5">
                        Discount Text
                      </label>
                      <input
                        value={sale.discountText}
                        onChange={(e) => updateSale({ discountText: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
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
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm font-mono text-brown"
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
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown"
                    />
                  </div>

                  {/* Popup Poster Image Upload */}
                  <div className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/12 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light font-semibold">
                        Popup Poster Image (Optional)
                      </label>
                      {sale.popupImage && (
                        <button
                          type="button"
                          onClick={() => updateSale({ popupImage: "" })}
                          className="inline-flex items-center gap-1 text-[11px] text-rose-700 hover:text-rose-900 font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove Image
                        </button>
                      )}
                    </div>

                    {sale.popupImage && (
                      <div className="relative h-36 w-full rounded-xl overflow-hidden border border-brown/15 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={sale.popupImage}
                          alt="Popup Poster Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-brown text-ivory text-xs font-medium cursor-pointer hover:opacity-90 transition-opacity shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Poster
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void handleCloudUpload(file, "image", (url) =>
                                updateSale({ popupImage: url })
                              );
                            }
                          }}
                        />
                      </label>
                      <input
                        type="url"
                        placeholder="Or paste poster image URL..."
                        value={sale.popupImage || ""}
                        onChange={(e) => updateSale({ popupImage: e.target.value })}
                        className="flex-1 px-3.5 py-2 rounded-full bg-white border border-brown/15 text-xs text-brown"
                      />
                    </div>
                  </div>

                  {/* Popup Color Settings */}
                  <div className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/12 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light font-semibold">
                        Popup Theme &amp; Colors
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateSale({
                            popupBgColor: "#F8F1E7",
                            popupTextColor: "#332722",
                            popupAccentColor: "#D49B27",
                          })
                        }
                        className="text-[11px] text-copper-deep hover:text-brown underline cursor-pointer"
                      >
                        Reset Default
                      </button>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap gap-2">
                      {[
                        { name: "Turtle Cream", bg: "#F8F1E7", text: "#332722", accent: "#D49B27" },
                        { name: "Honey Gold", bg: "#FFF7DF", text: "#3A2812", accent: "#E09F1F" },
                        { name: "Espresso Luxe", bg: "#2B201A", text: "#F8F1E7", accent: "#F2C94C" },
                        { name: "Blush Rose", bg: "#F9EAE6", text: "#3B2420", accent: "#C96E65" },
                        { name: "Sage Mist", bg: "#EEF3EA", text: "#243020", accent: "#5C7A4E" },
                      ].map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            updateSale({
                              popupBgColor: preset.bg,
                              popupTextColor: preset.text,
                              popupAccentColor: preset.accent,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-brown/15 bg-white text-[11px] text-brown hover:border-brown cursor-pointer"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.bg }}
                          />
                          <span
                            className="w-3 h-3 rounded-full border border-black/15 -ml-2"
                            style={{ backgroundColor: preset.accent }}
                          />
                          {preset.name}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      <div>
                        <span className="block text-[10px] font-mono text-muted mb-1">
                          Background
                        </span>
                        <div className="flex items-center gap-1.5 bg-white border border-brown/15 rounded-xl px-2 py-1.5">
                          <input
                            type="color"
                            value={sale.popupBgColor || "#F8F1E7"}
                            onChange={(e) => updateSale({ popupBgColor: e.target.value })}
                            className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="text-[10px] font-mono text-brown truncate">
                            {sale.popupBgColor || "#F8F1E7"}
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] font-mono text-muted mb-1">
                          Text Color
                        </span>
                        <div className="flex items-center gap-1.5 bg-white border border-brown/15 rounded-xl px-2 py-1.5">
                          <input
                            type="color"
                            value={sale.popupTextColor || "#332722"}
                            onChange={(e) => updateSale({ popupTextColor: e.target.value })}
                            className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="text-[10px] font-mono text-brown truncate">
                            {sale.popupTextColor || "#332722"}
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] font-mono text-muted mb-1">
                          Accent / CTA
                        </span>
                        <div className="flex items-center gap-1.5 bg-white border border-brown/15 rounded-xl px-2 py-1.5">
                          <input
                            type="color"
                            value={sale.popupAccentColor || "#D49B27"}
                            onChange={(e) => updateSale({ popupAccentColor: e.target.value })}
                            className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="text-[10px] font-mono text-brown truncate">
                            {sale.popupAccentColor || "#D49B27"}
                          </span>
                        </div>
                      </div>
                    </div>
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

                <div className="lg:col-span-6 bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl text-brown">
                      Offer Products
                    </h3>
                    <span className="text-xs font-mono bg-[#DFC8AC] text-brown px-3 py-1 rounded-full">
                      {sale.productIds.length} Selected
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {allAdminProducts.filter((p) => !overrides[p.id]?.deleted).map((product) => {
                      const selected = sale.productIds.includes(product.id);
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => toggleProduct(product.id)}
                          className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                            selected
                              ? "bg-[#F8F1E7] border-brown"
                              : "bg-[#F8F1E7]/50 border-brown/10"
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

            {/* ── 4.5. CUSTOM COUPON CODES ─────────────────────────────────── */}
            {activeTab === "coupons" && (
              <div className="space-y-6">
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
                  <div>
                    <h2 className="font-serif text-3xl text-brown">
                      Custom Coupon Codes
                    </h2>
                    <p className="text-xs text-brown-light mt-1">
                      Create personalized coupon codes for specific customers, influencers, or offers and set the exact % discount.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCouponFormError("");
                      const pctNum = Number(newCouponPct);
                      if (!Number.isFinite(pctNum) || pctNum < 1 || pctNum > 90) {
                        setCouponFormError("Discount percentage must be between 1% and 90%.");
                        return;
                      }
                      const res = addCoupon({
                        code: newCouponCode,
                        discountPercent: pctNum,
                        forWhom: newCouponFor,
                      });
                      if (!res.ok) {
                        setCouponFormError(res.error || "Could not create coupon.");
                        return;
                      }
                      setNewCouponCode("");
                      setNewCouponPct("20");
                      setNewCouponFor("");
                    }}
                    className="p-5 rounded-2xl bg-[#F8F1E7] border border-brown/12 grid sm:grid-cols-12 gap-3 items-end"
                  >
                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        Coupon Code *
                      </label>
                      <input
                        type="text"
                        value={newCouponCode}
                        onChange={(e) => {
                          setNewCouponCode(
                            e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "")
                          );
                          if (couponFormError) setCouponFormError("");
                        }}
                        placeholder="e.g. DHRUV25"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs font-mono text-brown"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        Off (%) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={newCouponPct}
                        onChange={(e) => {
                          setNewCouponPct(e.target.value);
                          if (couponFormError) setCouponFormError("");
                        }}
                        placeholder="20"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-[10px] font-mono uppercase tracking-[0.14em] text-brown-light mb-1">
                        Created For (Optional)
                      </label>
                      <input
                        type="text"
                        value={newCouponFor}
                        onChange={(e) => setNewCouponFor(e.target.value)}
                        placeholder="e.g. Ananya / VIP Drop"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFC8AC]/45 border border-brown/15 text-xs text-brown"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        className="btn-pill bg-brown text-ivory w-full py-2.5 text-xs uppercase tracking-[0.12em]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>

                    {couponFormError && (
                      <p className="sm:col-span-12 text-xs text-coral">
                        {couponFormError}
                      </p>
                    )}
                  </form>

                  <div className="space-y-3">
                    {coupons.map((c) => (
                      <div
                        key={c.id}
                        className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono font-semibold text-sm text-brown bg-[#DFC8AC] px-3 py-1 rounded-full">
                              {c.code}
                            </span>
                            <span className="text-sm font-semibold text-copper-deep">
                              {c.discountPercent}% OFF
                            </span>
                          </div>
                          <p className="text-xs text-muted mt-1">
                            For: {c.forWhom || "Custom Offer"} · Created {c.createdAt}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleCoupon(c.id)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                              c.isActive
                                ? "bg-brown text-ivory"
                                : "bg-[#DFC8AC] text-brown-light"
                            }`}
                          >
                            {c.isActive ? "Active" : "Paused"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCoupon(c.id)}
                            aria-label={`Delete coupon ${c.code}`}
                            className="p-2 rounded-full text-coral hover:bg-[#DFC8AC] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── 5. CUSTOMERS ─────────────────────────────────────────────── */}
            {activeTab === "customers" && (
              <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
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
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-semibold text-brown">
                                {acc.name}
                              </p>
                              {"provider" in acc && typeof (acc as { provider?: string }).provider === "string" && (
                                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#DFC8AC] text-brown">
                                  {(acc as { provider?: string }).provider}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted">
                              Email: <span className="text-brown font-medium">{acc.email}</span>
                              {" · "}
                              Phone:{" "}
                              <span className="text-brown font-medium">
                                {acc.phone ? acc.phone : "Not provided"}
                              </span>
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-brown-light">
                            <span className="bg-[#DFC8AC] text-brown px-3 py-1 rounded-full">
                              {accOrders.length} Orders
                            </span>
                            <span className="bg-[#DFC8AC] text-brown px-3 py-1 rounded-full">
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
              <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-5">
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
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10 flex items-start justify-between gap-4"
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
                            className="p-2 rounded-full text-coral hover:bg-[#DFC8AC] transition-colors cursor-pointer"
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
                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-4">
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
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10"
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

                <div className="bg-[#DFC8AC] border border-brown/12 rounded-3xl p-6 sm:p-8 space-y-4">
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
                          className="p-4 rounded-2xl bg-[#F8F1E7] border border-brown/10"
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
