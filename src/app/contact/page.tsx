"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, MapPin, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { useInquiryStore } from "@/lib/store";
import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    message?: string;
  }>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Order & Shipping Support",
    message: "",
  });

  const validateForm = () => {
    const nextErrors: typeof errors = {};
    const trimmedName = form.name.trim();
    if (!/^[a-zA-Z\s]{2,}$/.test(trimmedName)) {
      nextErrors.name = "Please enter a valid name (letters only, min 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!/^\d{10}$/.test(form.phone)) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "Please enter at least 10 characters in your message.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    useInquiryStore.getState().addContact({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone,
      subject: form.subject,
      message: form.message.trim(),
    });
    setSubmitted(true);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep transition-colors";

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[280px] lg:h-[320px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey="contact"
              fallback="/images/hand-jar.jpg"
              alt="Contact Turtle Skincare"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#DFC8AC] mb-3">
                CONTACT TURTLE™
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                We’d love to hear from{" "}
                <em className="italic text-[#B58454]">you.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Split Layout */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left: Contact Info */}
          <AnimateOnScroll variants={fadeLeft} className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-3">
                GET IN TOUCH
              </p>
              <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.05] tracking-[-0.03em] text-brown mb-4">
                Questions about your{" "}
                <em className="italic text-copper-deep">routine?</em>
              </h2>
              <p className="text-sm sm:text-base text-brown-light leading-relaxed">
                Whether you need help picking a routine, tracking an order, or
                just want to say hi — our team replies within 24 hours.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  icon: Mail,
                  label: "EMAIL",
                  value: "hello@turtleskin.in",
                },
                {
                  icon: Clock,
                  label: "SUPPORT HOURS",
                  value: "Mon – Sat, 10:00 AM – 6:30 PM IST",
                },
                {
                  icon: MapPin,
                  label: "STUDIO",
                  value: "New Delhi, India",
                },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="p-4 rounded-2xl bg-[#DFC8AC] border border-brown/10 flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#DFC8AC] border border-brown/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-brown" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
                      {label}
                    </p>
                    <p className="text-sm text-brown">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimateOnScroll>

          {/* Right: Contact Form */}
          <AnimateOnScroll variants={fadeRight} className="lg:col-span-7">
            {submitted ? (
              <div className="bg-[#DFC8AC] rounded-3xl p-10 text-center border border-brown/12">
                <CheckCircle2 className="w-14 h-14 text-copper-deep mx-auto mb-4" />
                <h2 className="font-serif text-3xl text-brown mb-3">
                  Message Sent!
                </h2>
                <p className="text-brown-light text-sm mb-6 max-w-md mx-auto">
                  Thanks for reaching out, {form.name || "friend"}. We&apos;ll get
                  back to you at {form.email || "your email"} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      subject: "Order & Shipping Support",
                      message: "",
                    });
                    setErrors({});
                  }}
                  className="btn-pill bg-brown text-ivory px-7 py-3 hover:bg-[#332722]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-[#DFC8AC] rounded-3xl p-6 sm:p-10 border border-brown/12 space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Your Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => {
                        const cleanName = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                        setForm({ ...form, name: cleanName });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      placeholder="Aarav Mehta"
                      className={inputClass}
                    />
                    {errors.name && (
                      <p className="text-xs text-coral mt-1.5">{errors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="aarav@example.com"
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="text-xs text-coral mt-1.5">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Phone Number *
                    </label>
                    <input
                      required
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setForm({ ...form, phone: digitsOnly });
                        if (errors.phone) setErrors({ ...errors, phone: undefined });
                      }}
                      placeholder="9876543210"
                      className={inputClass}
                    />
                    {errors.phone && (
                      <p className="text-xs text-coral mt-1.5">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Topic
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className={inputClass}
                    >
                      <option value="Order & Shipping Support">
                        Order & Shipping Support
                      </option>
                      <option value="Product & Routine Help">
                        Product & Routine Help
                      </option>
                      <option value="Returns & Refunds">Returns & Refunds</option>
                      <option value="Press & Partnerships">
                        Press & Partnerships
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      if (errors.message) setErrors({ ...errors, message: undefined });
                    }}
                    placeholder="How can we help you?"
                    className={inputClass}
                  />
                  {errors.message && (
                    <p className="text-xs text-coral mt-1.5">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-pill bg-brown text-ivory w-full py-4 text-sm font-medium hover:bg-[#332722]"
                >
                  Send Message
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </AnimateOnScroll>
        </div>
      </section>
    </div>
  );
}
