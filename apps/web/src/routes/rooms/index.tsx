import { createFileRoute } from "@tanstack/react-router";
import { AllRoomsSection } from "@/features/hotel-site/sections/all-rooms";

export const Route = createFileRoute("/rooms/")({
  component: RoomsPage,
});

function RoomsPage() {
  return <AllRoomsSection />;
}
