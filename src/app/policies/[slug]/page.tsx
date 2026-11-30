"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/motion";

const POLICIES: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    title: "Shipping Policy",
    updated: "November 2026",
    sections: [
      {
        heading: "Processing & Dispatch",
        body: "All orders are processed within 24–48 business hours. Once dispatched, you will receive a tracking link via email and SMS.",
      },
      {
        heading: "Shipping Rates",
        body: "Enjoy free shipping on all orders above ₹599 across India. Orders under ₹599 carry a flat ₹49 shipping fee.",
      },
      {
        heading: "Delivery Timeline",
        body: "Metro cities typically receive deliveries within 2–4 business days; other pin codes within 4–7 business days.",
      },
    ],
  },
  returns: {
    title: "Return & Refund Policy",
    updated: "November 2026",
    sections: [
      {
        heading: "7-Day Return Window",
        body: "We accept returns for unopened, unused products in their original packaging within 7 days of delivery, or if an item arrives damaged.",
      },
      {
        heading: "Damaged or Incorrect Items",
        body: "Please email hello@turtleskin.in within 48 hours of delivery with your order ID and unboxing photos for a prompt replacement or refund.",
      },
      {
        heading: "Refund Processing",
        body: "Approved refunds are credited to your original payment method within 5–7 business days.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "November 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: "We collect only the details needed to process your orders, improve your shopping experience, and share updates if you opt in.",
      },
      {
        heading: "Data Security",
        body: "Your personal and payment information is encrypted and never sold or rented to third parties.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "November 2026",
    sections: [
      {
        heading: "Use of Website",
        body: "By accessing Turtle Skincare, you agree to provide accurate checkout details and use our products as directed on each label.",
      },
      {
        heading: "Pricing & Availability",
        body: "All prices are listed in INR (inclusive of applicable taxes) and are subject to stock availability.",
      },
    ],
  },
};

function PolicyContent() {
  const params = useParams();
  const slug = (params.slug as string) || "shipping";
  const policy = POLICIES[slug] || POLICIES.shipping;

  return (
    <div className="bg-transparent text-brown pb-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
        <nav className="flex items-center gap-1.5 text-xs font-mono text-muted mb-8">
          <Link href="/" className="hover:text-brown transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-brown font-medium">{policy.title}</span>
        </nav>

        <AnimateOnScroll>
          <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-3">
            LAST UPDATED · {policy.updated}
          </p>
          <h1 className="font-serif font-normal text-4xl sm:text-6xl text-brown mb-10 leading-[1.05] tracking-[-0.03em]">
            {policy.title}
          </h1>

          <div className="space-y-6">
            {policy.sections.map((sec, i) => (
              <div
                key={sec.heading}
                className="p-6 sm:p-8 rounded-3xl bg-[#F6F0E6] border border-brown/10"
              >
                <span className="text-[10px] font-mono text-copper-deep block mb-2">
                  0{i + 1}
                </span>
                <h2 className="font-serif text-2xl text-brown mb-2">
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base text-brown-light leading-relaxed">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </div>
  );
}

export default function PolicyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-muted">
          Loading...
        </div>
      }
    >
      <PolicyContent />
    </Suspense>
  );
}
