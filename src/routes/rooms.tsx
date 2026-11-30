import { createFileRoute } from "@tanstack/react-router";
import { RoomsSection } from "@/features/hotel-site/sections";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/rooms")({
  head: () => hotelPageHead("rooms"),
  component: RoomsPage,
});

function RoomsPage() {
  return <RoomsSection standalone />;
}
