import { createFileRoute } from "@tanstack/react-router";
import { RoomsSection } from "@/features/hotel-site/sections/rooms";

export const Route = createFileRoute("/rooms/")({
  component: RoomsPage,
});

function RoomsPage() {
  return <RoomsSection standalone />;
}
