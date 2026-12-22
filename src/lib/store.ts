import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/constants";
import { syncToAtlas } from "@/lib/atlas-client";

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  size: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const existing = get().items.find((i) => i.variantId === item.variantId);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.variantId === item.variantId
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
            isOpen: true,
          });
        } else {
          set({ items: [...get().items, { ...item, quantity: 1 }], isOpen: true });
        }
      },

      removeItem: (variantId) => {
        set({ items: get().items.filter((i) => i.variantId !== variantId) });
      },

      updateQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(variantId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.variantId === variantId ? { ...i, quantity } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),
      toggleCart: () => set({ isOpen: !get().isOpen }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),
      subtotal: () =>
        get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    }),
    { name: "turtle-cart" }
  )
);

// Wishlist store
interface WishlistStore {
  items: string[]; // product IDs
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (productId) => {
        if (get().items.includes(productId)) {
          set({ items: get().items.filter((id) => id !== productId) });
        } else {
          set({ items: [...get().items, productId] });
        }
      },
      has: (productId) => get().items.includes(productId),
    }),
    { name: "turtle-wishlist" }
  )
);

// Product Reviews store
export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

interface ReviewStore {
  reviews: ProductReview[];
  addReview: (review: Omit<ProductReview, "id" | "date">) => void;
  deleteReview: (id: string) => void;
}

export const useReviewStore = create<ReviewStore>()(
  persist(
    (set, get) => ({
      reviews: [],
      addReview: (review) => {
        const newReview: ProductReview = {
          ...review,
          id: `rev_${Date.now()}`,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        };
        set({ reviews: [newReview, ...get().reviews] });
        void syncToAtlas("add_review", { review: newReview });
      },
      deleteReview: (id) => {
        set({ reviews: get().reviews.filter((r) => r.id !== id) });
        void syncToAtlas("delete_review", { id });
      },
    }),
    { name: "turtle-reviews" }
  )
);

// Customer Auth & Account store (local UI state — ready to swap for MongoDB API)
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

interface RegisteredAccount extends UserProfile {
  password: string;
}

export type OrderStatus = "Confirmed" | "Packed" | "Shipped" | "Delivered" | "Cancelled";

export interface UserOrder {
  id: string;
  billingId?: string;
  userEmail: string;
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  paymentMethod?: "online" | "cod";
  items?: Array<{ name: string; size: string; quantity: number; price: number }>;
  subtotal?: number;
  discountAmount?: number;
  couponCode?: string;
  shippingFee?: number;
  date: string;
  total: number;
  itemsCount: number;
  status: OrderStatus | string;
  shiprocketOrderId?: number | string;
  shiprocketShipmentId?: number | string;
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
}

export interface UserAddress {
  id: string;
  userEmail: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

interface AuthStore {
  user: UserProfile | null;
  accounts: RegisteredAccount[];
  orders: UserOrder[];
  guestOrderIds: string[];
  addresses: UserAddress[];
  signup: (data: { name: string; email: string; phone?: string; password: string }) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginWithGoogle: (data: { name: string; email: string }) => void;
  logout: () => void;
  updateProfile: (data: { name: string; phone?: string }) => void;
  addOrder: (order: Omit<UserOrder, "id" | "billingId" | "date" | "status">) => { orderId: string; billingId: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderShiprocket: (orderId: string, patch: Partial<UserOrder>) => void;
  addAddress: (addr: Omit<UserAddress, "id">) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accounts: [],
      orders: [],
      guestOrderIds: [],
      addresses: [],

      signup: ({ name, email, phone, password }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const exists = get().accounts.some((a) => a.email === normalizedEmail);
        if (exists) {
          return { ok: false, error: "An account with this email already exists. Please sign in." };
        }
        const newAcc: RegisteredAccount = {
          id: `usr_${Date.now()}`,
          name: name.trim(),
          email: normalizedEmail,
          phone: phone?.trim(),
          password,
        };
        const { password: _, ...profile } = newAcc;
        set({
          accounts: [...get().accounts, newAcc],
          user: profile,
        });
        void syncToAtlas("signup", {
          id: newAcc.id,
          name: newAcc.name,
          email: newAcc.email,
          phone: newAcc.phone || "",
          password,
        });
        return { ok: true };
      },

      login: (email, password) => {
        const normalizedEmail = email.trim().toLowerCase();
        const found = get().accounts.find((a) => a.email === normalizedEmail);
        if (!found) {
          return { ok: false, error: "No account found with this email. Please create an account." };
        }
        if (found.password !== password) {
          return { ok: false, error: "Incorrect password. Please try again." };
        }
        const { password: _, ...profile } = found;
        set({ user: profile });
        void syncToAtlas("upsert_user", {
          id: found.id,
          name: found.name,
          email: found.email,
          phone: found.phone || "",
          provider: "email",
        });
        return { ok: true };
      },

      loginWithGoogle: ({ name, email }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const existing = get().accounts.find((a) => a.email === normalizedEmail);
        if (existing) {
          const { password: _, ...profile } = existing;
          set({ user: profile });
          void syncToAtlas("upsert_user", {
            id: existing.id,
            name: existing.name,
            email: normalizedEmail,
            phone: existing.phone || "",
            provider: "google",
          });
          return;
        }
        const newAcc: RegisteredAccount = {
          id: `usr_${Date.now()}`,
          name: name.trim(),
          email: normalizedEmail,
          password: "",
        };
        const { password: _, ...profile } = newAcc;
        set({
          accounts: [...get().accounts, newAcc],
          user: profile,
        });
        void syncToAtlas("upsert_user", {
          id: newAcc.id,
          name: newAcc.name,
          email: normalizedEmail,
          provider: "google",
        });
      },

      logout: () => {
        set({ user: null });
        if (typeof window !== "undefined") {
          void fetch("/api/auth/me", { method: "DELETE" }).catch(() => {});
        }
      },

      updateProfile: ({ name, phone }) => {
        const current = get().user;
        if (!current) return;
        const updated = { ...current, name: name.trim(), phone: phone?.trim() };
        set({
          user: updated,
          accounts: get().accounts.map((a) =>
            a.id === current.id ? { ...a, name: updated.name, phone: updated.phone } : a
          ),
        });
        void syncToAtlas("update_profile", {
          id: current.id,
          email: current.email,
          name: updated.name,
          phone: updated.phone || "",
        });
      },

      addOrder: (order) => {
        const rand = Math.floor(100000 + Math.random() * 900000);
        const orderId = `#TRT-${rand}`;
        const billingId = `INV-${new Date().getFullYear()}-${rand}`;
        const newOrder: UserOrder = {
          ...order,
          id: orderId,
          billingId,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: "Confirmed",
        };
        const isGuest = !get().user;
        set({
          orders: [newOrder, ...get().orders],
          guestOrderIds: isGuest
            ? [orderId, ...(get().guestOrderIds || [])]
            : get().guestOrderIds || [],
        });
        void syncToAtlas("add_order", { order: newOrder });
        return { orderId, billingId };
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, status } : o
          ),
        });
        void syncToAtlas("update_order_status", { orderId, status });
      },

      updateOrderShiprocket: (orderId, patch) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, ...patch } : o
          ),
        });
      },

      addAddress: (addr) => {
        const exists = get().addresses.some(
          (a) =>
            a.userEmail === addr.userEmail &&
            a.address === addr.address &&
            a.pincode === addr.pincode
        );
        if (exists) return;
        set({
          addresses: [{ ...addr, id: `addr_${Date.now()}` }, ...get().addresses],
        });
      },
    }),
    { name: "turtle-auth" }
  )
);

// Sale & Admin Campaign store (local UI state — ready to connect to MongoDB Atlas)
export interface SaleCampaign {
  isActive: boolean;
  showPopup: boolean;
  saleName: string;
  badgeText: string;
  discountText: string;
  couponCode: string;
  description: string;
  productIds: string[];
  popupBgColor?: string;
  popupTextColor?: string;
  popupAccentColor?: string;
  popupImage?: string;
  updatedAt: string;
}

interface SaleStore {
  sale: SaleCampaign;
  updateSale: (partial: Partial<SaleCampaign>) => void;
  toggleProduct: (productId: string) => void;
}

export const useSaleStore = create<SaleStore>()(
  persist(
    (set, get) => ({
      sale: {
        isActive: true,
        showPopup: true,
        saleName: "Turtle Glow Edit",
        badgeText: "LIMITED TIME OFFER",
        discountText: "FLAT 20% OFF",
        couponCode: "TURTLE10",
        description:
          "Curated daily skincare essentials at special prices. Build your morning & night ritual while stocks last.",
        productIds: ["prod_1", "prod_4", "prod_6", "prod_3"],
        popupBgColor: "#F8F1E7",
        popupTextColor: "#332722",
        popupAccentColor: "#D49B27",
        popupImage: "",
        updatedAt: "2026-11-30",
      },
      updateSale: (partial) => {
        const nextSale = {
          ...get().sale,
          ...partial,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        set({ sale: nextSale });
        void syncToAtlas("update_sale", { sale: nextSale });
      },
      toggleProduct: (productId) => {
        const current = get().sale.productIds;
        const exists = current.includes(productId);
        const nextSale = {
          ...get().sale,
          productIds: exists
            ? current.filter((id) => id !== productId)
            : [...current, productId],
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        set({ sale: nextSale });
        void syncToAtlas("update_sale", { sale: nextSale });
      },
    }),
    { name: "turtle-sale" }
  )
);

// Inquiries & Collaborations store (for Admin Panel)
export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date: string;
}

export interface CollabApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  instagramUsername: string;
  followersCount: string;
  collaborationType: string;
  reason: string;
  date: string;
}

interface InquiryStore {
  contacts: ContactInquiry[];
  collabs: CollabApplication[];
  addContact: (data: Omit<ContactInquiry, "id" | "date">) => void;
  addCollab: (data: Omit<CollabApplication, "id" | "date">) => void;
}

export const useInquiryStore = create<InquiryStore>()(
  persist(
    (set, get) => ({
      contacts: [],
      collabs: [],
      addContact: (data) => {
        const newContact: ContactInquiry = {
          ...data,
          id: `msg_${Date.now()}`,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        };
        set({ contacts: [newContact, ...get().contacts] });
        void syncToAtlas("add_contact", { contact: newContact });
      },
      addCollab: (data) => {
        const newCollab: CollabApplication = {
          ...data,
          id: `col_${Date.now()}`,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        };
        set({ collabs: [newCollab, ...get().collabs] });
        void syncToAtlas("add_collab", { collab: newCollab });
      },
    }),
    { name: "turtle-inquiries" }
  )
);

// Admin Product & Media Overrides (name, description, price, stock, image, gallery, video, bestseller, delete)
export interface ProductOverride {
  name?: string;
  shortDescription?: string;
  sellingPrice?: number; // in paise
  mrp?: number; // in paise
  stock?: number;
  image?: string;
  galleryImages?: string[]; // up to 5 photos
  mediaType?: "image" | "video";
  videoUrl?: string;
  isBestseller?: boolean;
  deleted?: boolean;
}

export interface CustomProduct {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  shortDescription: string;
  mrp: number;
  sellingPrice: number;
  images: readonly string[];
  mediaType?: "image" | "video";
  videoUrl?: string;
  variants: readonly [{
    id: string;
    size: string;
    mrp: number;
    sellingPrice: number;
    stock: number;
  }];
  ingredients: string;
  benefits: readonly string[];
  skinTypes: readonly string[];
  usage: string;
  isBestseller: boolean;
  rating: number;
  reviewCount: number;
}

interface ProductAdminStore {
  overrides: Record<string, ProductOverride>;
  customProducts: CustomProduct[];
  heroImage: string | null;
  pageMedia: Record<string, string>;
  setOverride: (productId: string, patch: ProductOverride) => void;
  addProduct: (input: {
    name: string;
    category: string;
    shortDescription: string;
    description: string;
    sellingPrice: number;
    mrp: number;
    size: string;
    stock: number;
    image: string;
    galleryImages?: string[];
    mediaType?: "image" | "video";
    videoUrl?: string;
    skinTypes: string[];
    isBestseller: boolean;
  }) => void;
  deleteProduct: (productId: string) => void;
  restoreProduct: (productId: string) => void;
  setHeroImage: (url: string | null) => void;
  setPageMedia: (pageKey: string, url: string | null) => void;
}

export const useProductAdminStore = create<ProductAdminStore>()(
  persist(
    (set, get) => ({
      overrides: {},
      customProducts: [],
      heroImage: null,
      pageMedia: {},
      setOverride: (productId, patch) => {
        set({
          overrides: {
            ...get().overrides,
            [productId]: { ...get().overrides[productId], ...patch },
          },
        });
        void syncToAtlas("set_product_override", { productId, patch });
      },
      addProduct: (input) => {
        const id = `prod_custom_${Date.now()}`;
        const slugBase = input.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const slug = `${slugBase || "product"}-${Date.now().toString().slice(-4)}`;
        const cleanGallery = (input.galleryImages || []).filter(Boolean);
        const primaryImg = cleanGallery[0] || input.image || "/images/hero-jar.jpg";
        const newProd: CustomProduct = {
          id,
          name: input.name.trim(),
          slug,
          category: input.category,
          description: input.description.trim() || input.shortDescription.trim(),
          shortDescription: input.shortDescription.trim(),
          mrp: input.mrp,
          sellingPrice: input.sellingPrice,
          images: cleanGallery.length > 0 ? cleanGallery : [primaryImg],
          mediaType: input.mediaType || "image",
          videoUrl: input.videoUrl?.trim() || undefined,
          variants: [
            {
              id: `var_${Date.now()}`,
              size: input.size.trim() || "50ml",
              mrp: input.mrp,
              sellingPrice: input.sellingPrice,
              stock: input.stock,
            },
          ],
          ingredients: "Dermatologist-tested gentle active blend",
          benefits: ["Daily Care", "Gentle Formula", "Cruelty Free"],
          skinTypes: input.skinTypes.length > 0 ? input.skinTypes : ["All Skin Types"],
          usage: "Apply evenly on clean skin as part of your daily routine.",
          isBestseller: input.isBestseller,
          rating: 5.0,
          reviewCount: 1,
        };
        set({ customProducts: [newProd, ...get().customProducts] });
        void syncToAtlas("add_product", { product: newProd });
      },
      deleteProduct: (productId) => {
        if (productId.startsWith("prod_custom_")) {
          set({
            customProducts: get().customProducts.filter((p) => p.id !== productId),
          });
          void syncToAtlas("delete_product", { productId });
          return;
        }
        set({
          overrides: {
            ...get().overrides,
            [productId]: { ...get().overrides[productId], deleted: true },
          },
        });
        void syncToAtlas("delete_product", { productId });
      },
      restoreProduct: (productId) => {
        set({
          overrides: {
            ...get().overrides,
            [productId]: { ...get().overrides[productId], deleted: false },
          },
        });
        void syncToAtlas("restore_product", { productId });
      },
      setHeroImage: (url) => {
        set({ heroImage: url });
        void syncToAtlas("set_hero_image", { heroImage: url });
      },
      setPageMedia: (pageKey, url) => {
        const next = { ...(get().pageMedia || {}) };
        if (url) {
          next[pageKey] = url;
        } else {
          delete next[pageKey];
        }
        set({ pageMedia: next });
        void syncToAtlas("set_page_media", { pageMedia: next });
      },
    }),
    { name: "turtle-product-admin" }
  )
);

export type AnyProduct = Product | CustomProduct;

// Custom Coupon Codes store (Admin-controlled, synced with MongoDB Atlas)
export interface CouponCode {
  id: string;
  code: string;
  discountPercent: number;
  forWhom?: string;
  isActive: boolean;
  createdAt: string;
}

interface CouponStore {
  coupons: CouponCode[];
  addCoupon: (input: {
    code: string;
    discountPercent: number;
    forWhom?: string;
  }) => { ok: boolean; error?: string };
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
}

export const useCouponStore = create<CouponStore>()(
  persist(
    (set, get) => ({
      coupons: [
        {
          id: "coup_default_10",
          code: "TURTLE10",
          discountPercent: 10,
          forWhom: "All Customers",
          isActive: true,
          createdAt: "2026-11-30",
        },
      ],
      addCoupon: ({ code, discountPercent, forWhom }) => {
        const cleanCode = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
        if (cleanCode.length < 3) {
          return { ok: false, error: "Coupon code must be at least 3 characters." };
        }
        const pct = Math.min(90, Math.max(1, Math.round(discountPercent)));
        const exists = get().coupons.some((c) => c.code === cleanCode);
        if (exists) {
          return { ok: false, error: `Coupon "${cleanCode}" already exists.` };
        }
        const newCoupon: CouponCode = {
          id: `coup_${Date.now()}`,
          code: cleanCode,
          discountPercent: pct,
          forWhom: forWhom?.trim() || "Custom Offer",
          isActive: true,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        set({ coupons: [newCoupon, ...get().coupons] });
        void syncToAtlas("add_coupon", { coupon: newCoupon });
        return { ok: true };
      },
      toggleCoupon: (id) => {
        const target = get().coupons.find((c) => c.id === id);
        if (!target) return;
        const nextActive = !target.isActive;
        set({
          coupons: get().coupons.map((c) =>
            c.id === id ? { ...c, isActive: nextActive } : c
          ),
        });
        void syncToAtlas("toggle_coupon", { id, isActive: nextActive });
      },
      deleteCoupon: (id) => {
        set({ coupons: get().coupons.filter((c) => c.id !== id) });
        void syncToAtlas("delete_coupon", { id });
      },
    }),
    { name: "turtle-coupons" }
  )
);


// User Search History store for personalized product recommendations
interface SearchStore {
  recentSearches: string[];
  addSearch: (query: string) => void;
  clearSearches: () => void;
}

export const useSearchStore = create<SearchStore>()(
  persist(
    (set, get) => ({
      recentSearches: [],
      addSearch: (query) => {
        const clean = query.trim();
        if (clean.length < 2) return;
        const filtered = get().recentSearches.filter(
          (q) => q.toLowerCase() !== clean.toLowerCase()
        );
        set({ recentSearches: [clean, ...filtered].slice(0, 6) });
      },
      clearSearches: () => set({ recentSearches: [] }),
    }),
    { name: "turtle-search" }
  )
);


// Shipping & Delivery Charge settings store
export interface ShippingConfig {
  deliveryFee: number; // in paise (e.g. 4900 = Rs 49)
  freeDeliveryMin: number; // in paise (e.g. 59900 = Rs 599; 0 = always free)
  updatedAt?: string;
}

interface ShippingStore {
  shipping: ShippingConfig;
  updateShipping: (partial: Partial<ShippingConfig>) => void;
}

export const useShippingStore = create<ShippingStore>()(
  persist(
    (set, get) => ({
      shipping: {
        deliveryFee: 4900,
        freeDeliveryMin: 59900,
      },
      updateShipping: (partial) => {
        const nextShipping: ShippingConfig = {
          ...get().shipping,
          ...partial,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        set({ shipping: nextShipping });
        void syncToAtlas("update_shipping", { shipping: nextShipping });
      },
    }),
    { name: "turtle-shipping" }
  )
);


// Custom Skin Journal Posts store
export interface CustomJournalPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
}

interface JournalStore {
  customPosts: CustomJournalPost[];
  addPost: (input: {
    title: string;
    category: string;
    readTime: string;
    excerpt: string;
    content: string;
    image: string;
  }) => void;
  deletePost: (id: string) => void;
}

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      customPosts: [],
      addPost: (input) => {
        const slugBase = input.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const newPost: CustomJournalPost = {
          id: `jrn_${Date.now()}`,
          title: input.title.trim(),
          slug: `${slugBase || "article"}-${Date.now().toString().slice(-4)}`,
          category: input.category.trim() || "Skincare Guide",
          readTime: input.readTime.trim() || "4 min read",
          date: new Date().toISOString().slice(0, 10),
          excerpt: input.excerpt.trim(),
          content: input.content.trim(),
          image: input.image.trim() || "/images/macro-skin.jpg",
        };
        set({ customPosts: [newPost, ...get().customPosts] });
        void syncToAtlas("add_journal", { post: newPost });
      },
      deletePost: (id) => {
        set({ customPosts: get().customPosts.filter((p) => p.id !== id) });
        void syncToAtlas("delete_journal", { id });
      },
    }),
    { name: "turtle-journal" }
  )
);

// Site-wide Texts & Typography Settings store
export interface SiteContentConfig {
  headingFont: string;
  bodyFont: string;
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroCta: string;
  bestsellersHeading: string;
  routinesHeading: string;
  journalHeading: string;
  reviewsHeading: string;
  footerTagline: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  headingFont: "Fraunces",
  bodyFont: "Nunito Sans",
  heroEyebrow: "SKIN, CONSIDERED.",
  heroTitleLine1: "Your Skin. Your Rules.",
  heroTitleLine2: "Your Turtle.",
  heroSubtitle:
    "Thoughtful, science-backed daily formulations crafted for radiant, resilient Indian skin.",
  heroCta: "Shop Collection",
  bestsellersHeading: "THE COLLECTION.",
  routinesHeading: "SKINCARE ROUTINES.",
  journalHeading: "SKIN JOURNAL.",
  reviewsHeading: "LOVED BY REAL SKIN.",
  footerTagline:
    "Your Skin. Your Rules. Your Turtle. Thoughtful, accessible skincare crafted for young India.",
};

interface SiteContentStore {
  siteContent: SiteContentConfig;
  updateSiteContent: (partial: Partial<SiteContentConfig>) => void;
  resetSiteContent: () => void;
}

export const useSiteContentStore = create<SiteContentStore>()(
  persist(
    (set, get) => ({
      siteContent: DEFAULT_SITE_CONTENT,
      updateSiteContent: (partial) => {
        const next = { ...get().siteContent, ...partial };
        set({ siteContent: next });
        void syncToAtlas("update_site_content", { siteContent: next });
      },
      resetSiteContent: () => {
        set({ siteContent: DEFAULT_SITE_CONTENT });
        void syncToAtlas("update_site_content", { siteContent: DEFAULT_SITE_CONTENT });
      },
    }),
    { name: "turtle-site-content" }
  )
);
