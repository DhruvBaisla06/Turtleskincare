import { TurtleScrollReel } from "@/components/home/turtle-scroll-reel";
import { BestsellersSection } from "@/components/home/bestsellers";
import { RoutinesSection } from "@/components/home/routines";
import { JournalSection } from "@/components/home/journal";
import { TestimonialsSection } from "@/components/home/testimonials";
import { CollabSection } from "@/components/home/collab";

export default function HomePage() {
  return (
    <>
      <TurtleScrollReel />
      <BestsellersSection />
      <RoutinesSection />
      <JournalSection />
      <TestimonialsSection />
      <CollabSection />
    </>
  );
}
