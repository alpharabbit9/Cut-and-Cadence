import { BookingSteps } from "@/components/sections/BookingSteps";
import { Faq } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { LookbookPreview } from "@/components/sections/LookbookPreview";
import { ProcessStrip } from "@/components/sections/ProcessStrip";
import { ServicePreview } from "@/components/sections/ServicePreview";
import { StudioFeature } from "@/components/sections/StudioFeature";
import { TeamPreview } from "@/components/sections/TeamPreview";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ProcessStrip />
      <ServicePreview />
      <TeamPreview />
      <LookbookPreview />
      <BookingSteps />
      <StudioFeature />
      <Faq />
    </>
  );
}
