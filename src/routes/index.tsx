import { createFileRoute } from "@tanstack/react-router";
import { HeroSection, HomeOverview } from "@/features/hotel-site/sections";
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
