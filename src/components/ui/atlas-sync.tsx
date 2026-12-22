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
  useJournalStore,
  useSiteContentStore,
} from "@/lib/store";

const GOOGLE_FONT_URLS: Record<string, string> = {
  Fraunces: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&display=swap",
  "Playfair Display": "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&display=swap",
  "Cormorant Garamond": "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700&display=swap",
  "DM Serif Display": "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&display=swap",
  "Cinzel Decorative": "https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap",
  "Nunito Sans": "https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300..700&display=swap",
  "Bricolage Grotesque": "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@300..700&display=swap",
  "Plus Jakarta Sans": "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300..700&display=swap",
  Inter: "https://fonts.googleapis.com/css2?family=Inter:wght@300..700&display=swap",
};

function applyFonts(headingFont: string, bodyFont: string) {
  if (typeof document === "undefined") return;
  [headingFont, bodyFont].forEach((fontName) => {
    const href = GOOGLE_FONT_URLS[fontName];
    if (!href) return;
    const id = `turtle-gfont-${fontName.replace(/\s+/g, "-").toLowerCase()}`;
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  });
  document.documentElement.style.setProperty(
    "--font-serif",
    `"${headingFont}", Georgia, serif`
  );
  document.documentElement.style.setProperty(
    "--font-sans",
    `"${bodyFont}", system-ui, -apple-system, sans-serif`
  );
}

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
    if (data.siteContent) {
      useSiteContentStore.setState((prev) => ({
        siteContent: { ...prev.siteContent, ...data.siteContent },
      }));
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
    if (Array.isArray(data.journalPosts)) {
      useJournalStore.setState({ customPosts: data.journalPosts });
    }
    if (Array.isArray(data.orders) || Array.isArray(data.accounts) || Array.isArray(data.addresses)) {
      useAuthStore.setState((prev) => ({
        orders: Array.isArray(data.orders) ? data.orders : prev.orders,
        accounts: Array.isArray(data.accounts) ? data.accounts : prev.accounts,
        addresses: Array.isArray(data.addresses) ? data.addresses : prev.addresses,
      }));
    } else if (Array.isArray(data.myOrders)) {
      useAuthStore.setState({ orders: data.myOrders });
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
  const headingFont = useSiteContentStore((s) => s.siteContent.headingFont);
  const bodyFont = useSiteContentStore((s) => s.siteContent.bodyFont);

  useEffect(() => {
    void hydrateFromAtlas();
  }, []);

  useEffect(() => {
    applyFonts(headingFont, bodyFont);
  }, [headingFont, bodyFont]);

  return null;
}
