"use client";

import { useState } from "react";
import Image from "next/image";
import { Mail, MapPin, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { AnimateOnScroll, fadeLeft, fadeRight } from "@/components/ui/motion";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "Order & Shipping Support",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl bg-[#241611] border border-white/12 text-sm text-[#F7F0E8] placeholder:text-[#9A8577] focus:outline-none focus:border-[#F0B44C] transition-colors";

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[280px] lg:h-[320px] rounded-3xl overflow-hidden border border-white/10">
            <Image
              src="/images/hand-jar.jpg"
              alt="Contact Turtle Skincare"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F0B44C] mb-3">
                CONTACT TURTLE™
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F7F0E8]">
                We’d love to hear from{" "}
                <em className="italic text-[#F5C451]">you.</em>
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
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#F0B44C] mb-3">
                GET IN TOUCH
              </p>
              <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.05] tracking-[-0.03em] text-[#F7F0E8] mb-4">
                Questions about your{" "}
                <em className="italic text-[#F5C451]">routine?</em>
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
                  className="p-4 rounded-2xl bg-[#160E0B]/70 border border-white/10 flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#38241C] border border-white/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#F0B44C]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
                      {label}
                    </p>
                    <p className="text-sm text-[#F7F0E8]">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimateOnScroll>

          {/* Right: Contact Form */}
          <AnimateOnScroll variants={fadeRight} className="lg:col-span-7">
            {submitted ? (
              <div className="bg-[#160E0B]/85 rounded-3xl p-10 text-center border border-white/12">
                <CheckCircle2 className="w-14 h-14 text-[#F0B44C] mx-auto mb-4" />
                <h2 className="font-serif text-3xl text-[#F7F0E8] mb-3">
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
                      subject: "Order & Shipping Support",
                      message: "",
                    });
                  }}
                  className="btn-pill bg-[#F7F0E8] text-[#160E0B] px-7 py-3"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-[#160E0B]/80 backdrop-blur-md rounded-3xl p-6 sm:p-10 border border-white/12 space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#D8C7BA] mb-2">
                      Your Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Aarav Mehta"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#D8C7BA] mb-2">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="aarav@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#D8C7BA] mb-2">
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

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-[#D8C7BA] mb-2">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we help you?"
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-pill bg-[#F7F0E8] text-[#160E0B] w-full py-4 text-sm font-medium hover:bg-[#F5C451]"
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
