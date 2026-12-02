import { createFileRoute } from "@tanstack/react-router";
import { BookingSection } from "@/features/hotel-site/sections/booking";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

interface ContactSearch {
  room?: string;
  checkin?: string;
  checkout?: string;
  guests?: number;
}

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const result: ContactSearch = {};
    if (typeof search["room"] === "string" && search["room"].length > 0) {
      result.room = search["room"];
    }
    for (const [key, target] of [
      ["checkin", "checkin"],
      ["checkout", "checkout"],
    ] as const) {
      const value = search[key];
      if (typeof value === "string" && ISO_DATE.test(value)) {
        result[target] = value;
      }
    }
    const guests = Number(search["guests"]);
    if (Number.isInteger(guests) && guests >= 1 && guests <= 20) {
      result.guests = guests;
    }
    return result;
  },
  head: (ctx) => hotelPageHead("contact", localeFromHeadContext(ctx)),
  component: ContactPage,
});

function ContactPage() {
  const { room, checkin, checkout, guests } = Route.useSearch();
  return (
    <BookingSection
      standalone
      {...(room ? { initialRoom: room } : {})}
      {...(checkin ? { initialCheckIn: checkin } : {})}
      {...(checkout ? { initialCheckOut: checkout } : {})}
      {...(guests ? { initialGuests: guests } : {})}
    />
  );
}
