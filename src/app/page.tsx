import { HeroSection } from "@/components/home/hero";
import { OrderHistorySection } from "@/components/home/order-history";
import { RecommendationsSection } from "@/components/home/recommendations";
import { BestsellersSection } from "@/components/home/bestsellers";
import { BrandStorySection } from "@/components/home/brand-story";
import { RoutinesSection } from "@/components/home/routines";
import { JournalSection } from "@/components/home/journal";
import { TestimonialsSection } from "@/components/home/testimonials";
import { CollabSection } from "@/components/home/collab";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <OrderHistorySection />
      <RecommendationsSection />
      <BestsellersSection />
      <BrandStorySection />
      <RoutinesSection />
      <JournalSection />
      <TestimonialsSection />
      <CollabSection />
    </>
  );
}
