import { createFileRoute } from "@tanstack/react-router";
import { LocationSection } from "@/features/hotel-site/sections/location";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/location")({
  head: () => hotelPageHead("location"),
  component: LocationPage,
});

function LocationPage() {
  return <LocationSection standalone />;
}
