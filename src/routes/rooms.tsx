import { Outlet, createFileRoute } from "@tanstack/react-router";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/rooms")({
  head: () => hotelPageHead("rooms"),
  component: () => <Outlet />,
});
