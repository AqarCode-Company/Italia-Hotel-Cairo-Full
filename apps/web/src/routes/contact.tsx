import { createFileRoute, redirect } from "@tanstack/react-router";
import { ContactPageSection } from "@/features/hotel-site/sections/contact-page";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { OLD_SLUG_TO_CATEGORY, ALL_UNIT_IDS, ALL_CATEGORY_IDS } from "@/data/room-categories";

interface ContactSearch {
  room?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

function resolveRoomForBooking(raw: string): string | undefined {
  if ((ALL_UNIT_IDS as readonly string[]).includes(raw)) return raw;
  if ((ALL_CATEGORY_IDS as readonly string[]).includes(raw)) return raw;
  const mapped = OLD_SLUG_TO_CATEGORY[raw];
  if (mapped) return mapped;
  return undefined;
}

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const result: ContactSearch = {};
    if (typeof search["room"] === "string" && search["room"].length > 0) {
      result.room = search["room"];
    }
    // Accept both camelCase and lowercase variants from old links
    const rawIn = search["checkIn"] ?? search["checkin"];
    if (typeof rawIn === "string" && ISO_DATE.test(rawIn)) result.checkIn = rawIn;
    const rawOut = search["checkOut"] ?? search["checkout"];
    if (typeof rawOut === "string" && ISO_DATE.test(rawOut)) result.checkOut = rawOut;
    const guests = Number(search["guests"]);
    if (Number.isInteger(guests) && guests >= 1 && guests <= 20) result.guests = guests;
    return result;
  },
  beforeLoad: ({ search }) => {
    // Any booking-like param → redirect to /booking (old links + home booking bar)
    if (
      search.room !== undefined ||
      search.checkIn !== undefined ||
      search.checkOut !== undefined ||
      search.guests !== undefined
    ) {
      const resolvedRoom = search.room ? resolveRoomForBooking(search.room) : undefined;
      throw redirect({
        to: "/booking",
        search: {
          ...(resolvedRoom !== undefined ? { room: resolvedRoom } : {}),
          ...(search.checkIn !== undefined ? { checkIn: search.checkIn } : {}),
          ...(search.checkOut !== undefined ? { checkOut: search.checkOut } : {}),
          ...(search.guests !== undefined ? { guests: search.guests } : {}),
        },
      });
    }
  },
  head: (ctx) => hotelPageHead("contact", localeFromHeadContext(ctx)),
  component: ContactPage,
});

function ContactPage() {
  return <ContactPageSection />;
}
