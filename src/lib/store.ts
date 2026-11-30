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

export interface UserOrder {
  id: string;
  userEmail: string;
  date: string;
  total: number;
  itemsCount: number;
  status: string;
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
