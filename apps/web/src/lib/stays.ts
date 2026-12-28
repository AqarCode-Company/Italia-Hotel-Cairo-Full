import type { Locale } from "@/i18n/config";
import { getDirection } from "@/i18n/config";
import { formatDateForMessage, nightsBetween, parseIsoDate } from "./booking-dates";
import type { BookingStatus, BookingSummary } from "./bookings";

/** Pure rules for the bookings tab: which stay comes first, and how dates read. */

export interface BookingGroups {
  /** The stay happening now or the nearest one ahead. */
  next: BookingSummary | null;
  upcoming: BookingSummary[];
  /** Finished, cancelled or missed stays, newest first. */
  past: BookingSummary[];
}

const CLOSED = ["cancelled", "no_show"];

/** What the guest sees: a stay whose dates have passed is over, not "confirmed". */
export type StayState = BookingStatus | "ended";

export function stayState(
  booking: Pick<BookingSummary, "status" | "check_out">,
  today: string,
): StayState {
  if (CLOSED.includes(booking.status)) return booking.status;
  return booking.check_out && booking.check_out < today ? "ended" : booking.status;
}

/** `today` is a hotel-local ISO date; ISO dates compare correctly as text. */
export function groupBookings(bookings: readonly BookingSummary[], today: string): BookingGroups {
  const isOpen = (booking: BookingSummary) =>
    ![...CLOSED, "ended"].includes(stayState(booking, today));
  // Bookings without a date go last.
  const start = (booking: BookingSummary) => booking.check_in ?? "9999";
  const open = bookings.filter(isOpen).sort((a, b) => start(a).localeCompare(start(b)));
  const next = open.find((booking) => booking.check_in) ?? null;
  return {
    next,
    upcoming: open.filter((booking) => booking !== next),
    past: bookings
      .filter((booking) => !isOpen(booking))
      .sort((a, b) => (b.check_in ?? "").localeCompare(a.check_in ?? "")),
  };
}

export function hotelTodayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function daysFrom(fromIso: string, toIso: string): number | null {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  return from && to ? nightsBetween(from, to) : null;
}

export function stayNights(booking: Pick<BookingSummary, "check_in" | "check_out">): number | null {
  if (!booking.check_in || !booking.check_out) return null;
  return daysFrom(booking.check_in, booking.check_out);
}

function numberLocale(locale: Locale): string {
  return getDirection(locale) === "rtl" ? "ar-EG" : "en-GB";
}

/** Same digits as the dates beside it. */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(numberLocale(locale)).format(value);
}

/** "in 3 days", "tomorrow", "today", with the right Arabic plural. */
export function formatDaysAhead(days: number, locale: Locale): string {
  return new Intl.RelativeTimeFormat(numberLocale(locale), { numeric: "auto" }).format(days, "day");
}

/** "12 Jan 2027 – 15 Jan 2027", or null when a date is still open. */
export function formatStayDates(
  booking: Pick<BookingSummary, "check_in" | "check_out">,
  locale: Locale,
): string | null {
  if (!booking.check_in || !booking.check_out) return null;
  return `${formatDateForMessage(booking.check_in, locale)} – ${formatDateForMessage(booking.check_out, locale)}`;
}
