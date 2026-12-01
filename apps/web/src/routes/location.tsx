import { createFileRoute } from "@tanstack/react-router";
import { LocationSection } from "@/features/hotel-site/sections/location";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/location")({
  head: (ctx) => hotelPageHead("location", localeFromHeadContext(ctx)),
  component: LocationPage,
});

function LocationPage() {
  return <LocationSection standalone />;
}
