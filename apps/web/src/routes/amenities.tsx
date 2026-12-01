import { createFileRoute } from "@tanstack/react-router";
import { AmenitiesSection } from "@/features/hotel-site/sections/amenities";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/amenities")({
  head: (ctx) => hotelPageHead("amenities", localeFromHeadContext(ctx)),
  component: AmenitiesPage,
});

function AmenitiesPage() {
  return <AmenitiesSection standalone />;
}
