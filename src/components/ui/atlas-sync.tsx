"use client";

import { useEffect } from "react";
import {
  useSaleStore,
  useProductAdminStore,
  useReviewStore,
  useAuthStore,
  useInquiryStore,
  useCouponStore,
  useShippingStore,
} from "@/lib/store";

export async function hydrateFromAtlas(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch("/api/store/sync", { cache: "no-store" });
    const data = await res.json();
    if (!data?.connected) return;

    if (data.sale) {
      useSaleStore.setState({ sale: data.sale });
    }
    if (data.shipping) {
      useShippingStore.setState({ shipping: data.shipping });
    }
    if (data.heroImage !== undefined || data.pageMedia !== undefined || data.customProducts || data.overrides) {
      useProductAdminStore.setState((prev) => ({
        heroImage: data.heroImage !== undefined ? data.heroImage : prev.heroImage,
        pageMedia:
          data.pageMedia && typeof data.pageMedia === "object"
            ? data.pageMedia
            : prev.pageMedia,
        customProducts: Array.isArray(data.customProducts)
          ? data.customProducts
          : prev.customProducts,
        overrides:
          data.overrides && typeof data.overrides === "object"
            ? data.overrides
            : prev.overrides,
      }));
    }
    if (Array.isArray(data.reviews) && data.reviews.length > 0) {
      useReviewStore.setState({ reviews: data.reviews });
    }
    if (Array.isArray(data.coupons) && data.coupons.length > 0) {
      useCouponStore.setState({ coupons: data.coupons });
    }
    if (Array.isArray(data.orders) || Array.isArray(data.accounts) || Array.isArray(data.addresses)) {
      useAuthStore.setState((prev) => ({
        orders: Array.isArray(data.orders) ? data.orders : prev.orders,
        accounts: Array.isArray(data.accounts) ? data.accounts : prev.accounts,
        addresses: Array.isArray(data.addresses) ? data.addresses : prev.addresses,
      }));
    } else if (Array.isArray(data.myOrders)) {
      useAuthStore.setState((prev) => {
        const atlasIds = new Set(data.myOrders.map((o: { id: string }) => o.id));
        const localOnly = prev.orders.filter((o) => !atlasIds.has(o.id));
        return { orders: [...data.myOrders, ...localOnly] };
      });
    }
    if (Array.isArray(data.contacts) || Array.isArray(data.collabs)) {
      useInquiryStore.setState((prev) => ({
        contacts: Array.isArray(data.contacts) ? data.contacts : prev.contacts,
        collabs: Array.isArray(data.collabs) ? data.collabs : prev.collabs,
      }));
    }
  } catch {
    // Ignore transient errors
  }
}

export function AtlasSync() {
  useEffect(() => {
    void hydrateFromAtlas();
  }, []);

  return null;
}
