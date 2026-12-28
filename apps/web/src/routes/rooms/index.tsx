import { createFileRoute } from "@tanstack/react-router";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { AllRoomsSection } from "@/features/hotel-site/sections/all-rooms";

export const Route = createFileRoute("/rooms/")({
  head: (ctx) => hotelPageHead("rooms", localeFromHeadContext(ctx)),
  component: RoomsPage,
});

function RoomsPage() {
  return <AllRoomsSection />;
}
