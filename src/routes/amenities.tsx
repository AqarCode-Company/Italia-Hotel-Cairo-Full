import { createFileRoute } from "@tanstack/react-router";
import { AmenitiesSection } from "@/features/hotel-site/sections";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/amenities")({
  head: () => hotelPageHead("amenities"),
  component: AmenitiesPage,
});

function AmenitiesPage() {
  return <AmenitiesSection standalone />;
}
