import { createFileRoute } from "@tanstack/react-router";
import { SectionDivider } from "@/features/hotel-site/components/section-divider";
import { GallerySection } from "@/features/hotel-site/sections/gallery";
import { HeroSection } from "@/features/hotel-site/sections/hero";
import { HomeBooking } from "@/features/hotel-site/sections/home-booking";
import { HomeOverview } from "@/features/hotel-site/sections/home-overview";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/")({
  head: (ctx) => hotelPageHead("home", localeFromHeadContext(ctx)),
  component: Index,
});

function Index() {
  return (
    <>
      <HeroSection />
      <div className="relative z-10 -mt-12 text-background">
        <SectionDivider />
      </div>
      <HomeBooking />
      <div className="relative z-20 -mt-12 text-background">
        <SectionDivider />
      </div>
      <GallerySection />
      <div className="relative z-20 -mt-12 text-background">
        <SectionDivider />
      </div>
      <HomeOverview />
    </>
  );
}
