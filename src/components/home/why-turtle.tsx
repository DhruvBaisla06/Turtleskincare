"use client";

import { Heart, Shield, Sparkles, Leaf, IndianRupee, Sun } from "lucide-react";
import { AnimateOnScroll, StaggerOnScroll, StaggerItem, scaleUp } from "@/components/ui/motion";

const values = [
  {
    icon: IndianRupee,
    title: "Actually Affordable",
    description: "Quality skincare that doesn't burn a hole in your pocket. Because good skin shouldn't be a luxury.",
    color: "bg-gold/20 text-brown",
  },
  {
    icon: Sparkles,
    title: "Youth-Focused",
    description: "Designed for young Indian skin. Fun, modern, and made for the generation that breaks beauty standards.",
    color: "bg-lavender/20 text-brown",
  },
  {
    icon: Leaf,
    title: "Thoughtful Ingredients",
    description: "Every product is formulated with ingredients we believe in. No unnecessary fillers, no empty promises.",
    color: "bg-mint/20 text-brown",
  },
  {
    icon: Shield,
    title: "Dermat-Conscious",
    description: "Formulations developed with skincare science in mind. Gentle enough for daily use, effective for real results.",
    color: "bg-sky/20 text-brown",
  },
  {
    icon: Sun,
    title: "Routine-First Approach",
    description: "We don't just sell products — we help you build routines. Step-by-step guidance for skincare beginners.",
    color: "bg-peach/20 text-brown",
  },
  {
    icon: Heart,
    title: "Community Love",
    description: "Built by our community, for our community. Your feedback shapes every product we create.",
    color: "bg-pink/20 text-brown",
  },
];

export function WhyTurtleSection() {
  return (
    <section className="py-20 sm:py-28 bg-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimateOnScroll className="text-center mb-14">
          <span className="text-sm font-medium text-sage-dark uppercase tracking-wider">
            Our Promise
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brown mt-2 mb-4">
            Why Turtle? 🐢
          </h2>
          <p className="text-muted max-w-md mx-auto">
            Six reasons why thousands of young Indians trust their skin to us.
          </p>
        </AnimateOnScroll>

        <StaggerOnScroll className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {values.map((value) => (
            <StaggerItem key={value.title}>
              <div className="bg-white rounded-3xl p-7 border border-border-soft/50 h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div
                  className={`w-12 h-12 ${value.color} rounded-2xl flex items-center justify-center mb-5`}
                >
                  <value.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-brown text-lg mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {value.description}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerOnScroll>
      </div>
    </section>
  );
}
