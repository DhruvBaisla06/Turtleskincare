"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Package, MapPin, Heart } from "lucide-react";
import { AnimateOnScroll } from "@/components/ui/motion";

export default function AccountPage() {
  const [tab, setTab] = useState<"profile" | "orders" | "addresses">("profile");

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimateOnScroll className="mb-10">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown mb-2">
            My Account 🐢
          </h1>
          <p className="text-muted text-sm">
            Manage your profile, saved addresses, and track your Turtle orders.
          </p>
        </AnimateOnScroll>

        <div className="grid md:grid-cols-[240px_1fr] gap-8">
          {/* Sidebar */}
          <div className="space-y-2">
            {[
              { id: "profile", label: "Profile", icon: User },
              { id: "orders", label: "Orders & Tracking", icon: Package },
              { id: "addresses", label: "Saved Addresses", icon: MapPin },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id as typeof tab)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  tab === id
                    ? "bg-sage text-brown"
                    : "bg-cream text-brown-light hover:bg-sage-light/30"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <Link
              href="/wishlist"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium bg-cream text-brown-light hover:bg-pink/20 transition-all"
            >
              <Heart className="w-4 h-4" />
              Wishlist
            </Link>
          </div>

          {/* Content */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-soft">
            {tab === "profile" && (
              <div>
                <h2 className="font-serif text-xl font-bold text-brown mb-5">
                  Personal Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted mb-1">Full Name</label>
                    <input
                      defaultValue="Turtle Customer"
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Email</label>
                    <input
                      defaultValue="hello@turtleskin.in"
                      className="w-full px-4 py-3 rounded-2xl bg-cream border border-border-soft text-sm"
                    />
                  </div>
                </div>
                <button className="btn-pill bg-brown text-white mt-6">
                  Save Changes
                </button>
              </div>
            )}

            {tab === "orders" && (
              <div className="text-center py-10">
                <span className="text-5xl block mb-3">📦</span>
                <h2 className="font-serif text-xl font-bold text-brown mb-2">
                  No orders yet
                </h2>
                <p className="text-muted text-sm mb-6">
                  Once you place an order, you can track its delivery status right here.
                </p>
                <Link href="/shop" className="btn-pill bg-sage text-brown">
                  Start Shopping
                </Link>
              </div>
            )}

            {tab === "addresses" && (
              <div>
                <h2 className="font-serif text-xl font-bold text-brown mb-4">
                  Saved Addresses
                </h2>
                <p className="text-sm text-muted">
                  Your saved shipping addresses will appear here after your first checkout.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
