import { createFileRoute } from "@tanstack/react-router";
import { BookingSection } from "@/features/hotel-site/sections/booking";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { ALL_UNIT_IDS, ALL_CATEGORY_IDS, OLD_SLUG_TO_CATEGORY } from "@/data/room-categories";

interface BookingSearch {
  room?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

function resolveRoomParam(raw: string): string | undefined {
  if ((ALL_UNIT_IDS as readonly string[]).includes(raw)) return raw;
  if ((ALL_CATEGORY_IDS as readonly string[]).includes(raw)) return raw;
  const mapped = OLD_SLUG_TO_CATEGORY[raw];
  if (mapped) return mapped;
  return undefined;
}

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): BookingSearch => {
    const result: BookingSearch = {};
    if (typeof search["room"] === "string" && search["room"].length > 0) {
      const resolved = resolveRoomParam(search["room"]);
      if (resolved) result.room = resolved;
    }
    if (typeof search["checkIn"] === "string" && ISO_DATE.test(search["checkIn"])) {
      result.checkIn = search["checkIn"];
    }
    if (typeof search["checkOut"] === "string" && ISO_DATE.test(search["checkOut"])) {
      result.checkOut = search["checkOut"];
    }
    const guests = Number(search["guests"]);
    if (Number.isInteger(guests) && guests >= 1 && guests <= 20) {
      result.guests = guests;
    }
    return result;
  },
  head: (ctx) => hotelPageHead("booking", localeFromHeadContext(ctx)),
  component: BookingPage,
});

function BookingPage() {
  const { room, checkIn, checkOut, guests } = Route.useSearch();
  return (
    <BookingSection
      standalone
      {...(room !== undefined ? { initialRoom: room } : {})}
      {...(checkIn !== undefined ? { initialCheckIn: checkIn } : {})}
      {...(checkOut !== undefined ? { initialCheckOut: checkOut } : {})}
      {...(guests !== undefined ? { initialGuests: guests } : {})}
    />
  );
}
