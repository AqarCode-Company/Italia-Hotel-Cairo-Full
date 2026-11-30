import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/features/hotel-site/sections/hero";
import { HomeOverview } from "@/features/hotel-site/sections/home-overview";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/")({
  head: () => hotelPageHead("home"),
  component: Index,
});

function Index() {
  return (
    <>
      <HeroSection />
      <HomeOverview />
    </>
  );
}
