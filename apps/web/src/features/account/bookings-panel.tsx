import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { formatDateForMessage } from "@/lib/booking-dates";
import type { BookingSummary } from "@/lib/bookings";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

export function BookingsPanel({
  bookings,
  failed,
  onRetry,
}: {
  bookings: BookingSummary[];
  failed: boolean;
  onRetry: () => void;
}) {
  const { t, locale } = useSiteCopy("account");

  if (failed) {
    return (
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <p role="alert" className="text-sm text-destructive">
          {t("bookings.error")}
        </p>
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-fit rounded-full px-5"
          onClick={onRetry}
        >
          {t("bookings.retry")}
        </Button>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm leading-6 text-muted-foreground">{t("bookings.empty")}</p>
        <Button asChild variant="outline" className="min-h-11 w-fit rounded-full px-5">
          <Link to="/contact">{t("bookings.emptyCta")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="grid gap-3">
      {bookings.map((booking) => (
        <li key={booking.reference_code} className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-foreground" dir="ltr">
              {booking.reference_code}
            </p>
            <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {t(`status.${booking.status}` as `status.${typeof booking.status}`)}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {booking.check_in
              ? formatDateForMessage(booking.check_in, locale)
              : t("bookings.dateUnknown")}
            {" → "}
            {booking.check_out
              ? formatDateForMessage(booking.check_out, locale)
              : t("bookings.dateUnknown")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {booking.guests === 1
              ? t("bookings.guestCount", { count: booking.guests })
              : t("bookings.guestCountPlural", { count: booking.guests ?? 0 })}
          </p>
          <Link
            to="/account/bookings/$reference"
            params={{ reference: booking.reference_code }}
            className="mt-3 inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("bookings.viewDetails")}
          </Link>
        </li>
      ))}
    </ul>
  );
}
