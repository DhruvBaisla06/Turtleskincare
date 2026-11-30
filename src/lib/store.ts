import { create } from "zustand";
import { persist } from "zustand/middleware";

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
      },
      deleteReview: (id) =>
        set({ reviews: get().reviews.filter((r) => r.id !== id) }),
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
  userEmail: string;
  customerName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  paymentMethod?: "online" | "cod";
  items?: Array<{ name: string; size: string; quantity: number; price: number }>;
  date: string;
  total: number;
  itemsCount: number;
  status: OrderStatus | string;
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
  addresses: UserAddress[];
  signup: (data: { name: string; email: string; phone?: string; password: string }) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginWithGoogle: (data: { name: string; email: string }) => void;
  logout: () => void;
  updateProfile: (data: { name: string; phone?: string }) => void;
  addOrder: (order: Omit<UserOrder, "id" | "date" | "status">) => string;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addAddress: (addr: Omit<UserAddress, "id">) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      accounts: [],
      orders: [],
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
        return { ok: true };
      },

      loginWithGoogle: ({ name, email }) => {
        const normalizedEmail = email.trim().toLowerCase();
        const existing = get().accounts.find((a) => a.email === normalizedEmail);
        if (existing) {
          const { password: _, ...profile } = existing;
          set({ user: profile });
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
      },

      logout: () => set({ user: null }),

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
      },

      addOrder: (order) => {
        const orderId = `#TRT-${Math.floor(100000 + Math.random() * 900000)}`;
        const newOrder: UserOrder = {
          ...order,
          id: orderId,
          date: new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          status: "Confirmed",
        };
        set({ orders: [newOrder, ...get().orders] });
        return orderId;
      },

      updateOrderStatus: (orderId, status) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId ? { ...o, status } : o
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
        updatedAt: "2026-11-30",
      },
      updateSale: (partial) =>
        set({
          sale: {
            ...get().sale,
            ...partial,
            updatedAt: new Date().toISOString().slice(0, 10),
          },
        }),
      toggleProduct: (productId) => {
        const current = get().sale.productIds;
        const exists = current.includes(productId);
        set({
          sale: {
            ...get().sale,
            productIds: exists
              ? current.filter((id) => id !== productId)
              : [...current, productId],
            updatedAt: new Date().toISOString().slice(0, 10),
          },
        });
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
      addContact: (data) =>
        set({
          contacts: [
            {
              ...data,
              id: `msg_${Date.now()}`,
              date: new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
            },
            ...get().contacts,
          ],
        }),
      addCollab: (data) =>
        set({
          collabs: [
            {
              ...data,
              id: `col_${Date.now()}`,
              date: new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              }),
            },
            ...get().collabs,
          ],
        }),
    }),
    { name: "turtle-inquiries" }
  )
);

// Admin Product Overrides (price, stock, bestseller)
export interface ProductOverride {
  sellingPrice?: number; // in paise
  stock?: number;
  isBestseller?: boolean;
}

interface ProductAdminStore {
  overrides: Record<string, ProductOverride>;
  setOverride: (productId: string, patch: ProductOverride) => void;
}

export const useProductAdminStore = create<ProductAdminStore>()(
  persist(
    (set, get) => ({
      overrides: {},
      setOverride: (productId, patch) =>
        set({
          overrides: {
            ...get().overrides,
            [productId]: { ...get().overrides[productId], ...patch },
          },
        }),
    }),
    { name: "turtle-product-admin" }
  )
);
