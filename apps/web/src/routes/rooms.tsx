import { Outlet, createFileRoute } from "@tanstack/react-router";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/rooms")({
  head: (ctx) => hotelPageHead("rooms", localeFromHeadContext(ctx)),
  component: () => <Outlet />,
});
