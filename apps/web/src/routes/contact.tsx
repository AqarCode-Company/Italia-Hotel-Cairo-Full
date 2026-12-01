import { createFileRoute } from "@tanstack/react-router";
import { BookingSection } from "@/features/hotel-site/sections/booking";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

interface ContactSearch {
  room?: string;
}

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    return typeof search["room"] === "string" && search["room"].length > 0
      ? { room: search["room"] }
      : {};
  },
  head: (ctx) => hotelPageHead("contact", localeFromHeadContext(ctx)),
  component: ContactPage,
});

function ContactPage() {
  const { room } = Route.useSearch();
  return <BookingSection standalone {...(room ? { initialRoom: room } : {})} />;
}
