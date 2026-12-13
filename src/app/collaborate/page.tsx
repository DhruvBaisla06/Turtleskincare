"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Upload, ArrowRight } from "lucide-react";
import { useInquiryStore } from "@/lib/store";
import {
  AnimateOnScroll,
  fadeLeft,
  fadeRight,
} from "@/components/ui/motion";
import { PageBannerMedia } from "@/components/ui/page-banner-media";

const collabSchema = z.object({
  fullName: z
    .string()
    .trim()
    .regex(/^[a-zA-Z\s]{2,}$/, "Please enter a valid name (letters only, min 2 characters)"),
  email: z.string().email("Please enter a valid email"),
  phone: z
    .string()
    .regex(/^\d{10}$/, "Please enter a valid 10-digit phone number"),
  instagramUsername: z.string().min(2, "Instagram handle is required"),
  instagramUrl: z.string().url("Please enter a valid Instagram URL"),
  youtubeUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  followersCount: z.string().regex(/^\d+$/, "Please enter numbers only"),
  contentCategory: z.string().min(1, "Select a content category"),
  collaborationType: z.string().min(1, "Select a collaboration type"),
  reason: z.string().min(15, "Tell us a bit more (at least 15 characters)"),
});

type CollabFormData = z.infer<typeof collabSchema>;

export default function CollaboratePage() {
  const [submitted, setSubmitted] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CollabFormData>({
    resolver: zodResolver(collabSchema),
  });

  const onSubmit = async (data: CollabFormData) => {
    await new Promise((r) => setTimeout(r, 400));
    useInquiryStore.getState().addCollab({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      instagramUsername: data.instagramUsername,
      followersCount: data.followersCount,
      collaborationType: data.collaborationType,
      reason: data.reason,
    });
    setSubmitted(true);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl bg-[#F8F1E7] border border-brown/15 text-sm text-brown placeholder:text-muted focus:outline-none focus:border-copper-deep transition-colors";

  return (
    <div className="bg-transparent text-brown overflow-x-clip">
      {/* Inset Rounded Hero Banner */}
      <section className="px-4 sm:px-10 lg:px-16 pt-4 pb-10">
        <AnimateOnScroll>
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] rounded-3xl overflow-hidden border border-brown/10">
            <PageBannerMedia
              pageKey="collaborate"
              fallback="/images/skin-motion.jpg"
              alt="Collaborate with Turtle"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#332722]/80 via-[#332722]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 max-w-2xl">
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#E8CFC3] mb-3">
                CREATOR COLLECTIVE
              </p>
              <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-[-0.03em] text-[#F8F1E7]">
                Create with{" "}
                <em className="italic text-[#D8A7A1]">Turtle.</em>
              </h1>
            </div>
          </div>
        </AnimateOnScroll>
      </section>

      {/* Split Layout: Editorial Perks + Application Form */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left: Creator Info */}
          <AnimateOnScroll variants={fadeLeft} className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-copper-deep mb-3">
                01 · PARTNERSHIPS
              </p>
              <h2 className="font-serif font-normal text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-brown mb-4">
                Let’s build stories{" "}
                <em className="italic text-copper-deep">together.</em>
              </h2>
              <p className="text-sm sm:text-base text-brown-light leading-relaxed">
                Are you a skincare creator, photographer, or storyteller? Apply to
                join the Turtle Creator Collective for PR gifting, paid reels, UGC
                shoots, and early product drops.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { num: "01", title: "PR Gifting", desc: "Curated Turtle routines delivered to your door." },
                { num: "02", title: "Paid Campaigns", desc: "Collaborate on launches & brand storytelling." },
                { num: "03", title: "UGC & Shoots", desc: "Create studio textures & candid skin content." },
              ].map((perk) => (
                <div
                  key={perk.num}
                  className="p-4 rounded-2xl bg-[#E8CFC3] border border-brown/10 flex items-center gap-4"
                >
                  <span className="font-mono text-xs text-copper-deep font-semibold">
                    {perk.num}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-brown">
                      {perk.title}
                    </p>
                    <p className="text-xs text-brown-light">{perk.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </AnimateOnScroll>

          {/* Right: Application Form */}
          <AnimateOnScroll variants={fadeRight} className="lg:col-span-7">
            {submitted ? (
              <div className="bg-[#E8CFC3] rounded-3xl p-10 text-center border border-brown/12">
                <CheckCircle2 className="w-14 h-14 text-copper-deep mx-auto mb-4" />
                <h2 className="font-serif text-3xl font-normal text-brown mb-3">
                  Application Received
                </h2>
                <p className="text-brown-light text-sm mb-6 max-w-md mx-auto">
                  Thank you for applying to collaborate with Turtle. Our creator
                  team will review your profile and reach out via email soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-pill bg-brown text-ivory px-7 py-3 hover:bg-[#332722]"
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-[#E8CFC3] rounded-3xl p-6 sm:p-10 border border-brown/12 space-y-5"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Full Name *
                    </label>
                    <input
                      {...register("fullName", {
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                        },
                      })}
                      placeholder="Zoya Sharma"
                      className={inputClass}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-coral mt-1">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      {...register("email")}
                      placeholder="zoya@example.com"
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="text-xs text-coral mt-1">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      {...register("phone", {
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
                        },
                      })}
                      placeholder="9876543210"
                      className={inputClass}
                    />
                    {errors.phone && (
                      <p className="text-xs text-coral mt-1">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Instagram Username *
                    </label>
                    <input
                      {...register("instagramUsername")}
                      placeholder="@zoyaglows"
                      className={inputClass}
                    />
                    {errors.instagramUsername && (
                      <p className="text-xs text-coral mt-1">
                        {errors.instagramUsername.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Instagram URL *
                    </label>
                    <input
                      {...register("instagramUrl")}
                      placeholder="https://instagram.com/zoyaglows"
                      className={inputClass}
                    />
                    {errors.instagramUrl && (
                      <p className="text-xs text-coral mt-1">
                        {errors.instagramUrl.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      YouTube URL (Optional)
                    </label>
                    <input
                      {...register("youtubeUrl")}
                      placeholder="https://youtube.com/@zoya"
                      className={inputClass}
                    />
                    {errors.youtubeUrl && (
                      <p className="text-xs text-coral mt-1">
                        {errors.youtubeUrl.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Followers *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      {...register("followersCount", {
                        onChange: (e) => {
                          e.target.value = e.target.value.replace(/\D/g, "");
                        },
                      })}
                      placeholder="15000"
                      className={inputClass}
                    />
                    {errors.followersCount && (
                      <p className="text-xs text-coral mt-1">
                        {errors.followersCount.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Category *
                    </label>
                    <select {...register("contentCategory")} className={inputClass}>
                      <option value="">Select...</option>
                      <option value="skincare">Skincare & Beauty</option>
                      <option value="lifestyle">Lifestyle & Gen-Z</option>
                      <option value="photography">Product Photography</option>
                      <option value="ugc">UGC Creator</option>
                    </select>
                    {errors.contentCategory && (
                      <p className="text-xs text-coral mt-1">
                        {errors.contentCategory.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                      Collab Type *
                    </label>
                    <select {...register("collaborationType")} className={inputClass}>
                      <option value="">Select...</option>
                      <option value="pr-gifting">PR Gifting</option>
                      <option value="paid-reel">Paid Campaign / Reel</option>
                      <option value="ugc-shoot">UGC / Photoshoot</option>
                      <option value="affiliate">Brand Ambassador</option>
                    </select>
                    {errors.collaborationType && (
                      <p className="text-xs text-coral mt-1">
                        {errors.collaborationType.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                    Why Turtle? *
                  </label>
                  <textarea
                    rows={4}
                    {...register("reason")}
                    placeholder="Tell us about your audience, content style, and why you love Turtle..."
                    className={inputClass}
                  />
                  {errors.reason && (
                    <p className="text-xs text-coral mt-1">
                      {errors.reason.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-[0.14em] text-brown-light mb-2">
                    Media Kit (PDF / Image)
                  </label>
                  <label className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl bg-[#F8F1E7] border border-dashed border-brown/25 cursor-pointer hover:border-copper-deep transition-colors">
                    <Upload className="w-4 h-4 text-copper-deep" />
                    <span className="text-xs text-brown-light">
                      {fileName || "Upload your media kit (optional)"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) =>
                        setFileName(e.target.files?.[0]?.name || null)
                      }
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-pill bg-brown text-ivory w-full py-4 text-sm font-medium hover:bg-[#332722]"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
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
