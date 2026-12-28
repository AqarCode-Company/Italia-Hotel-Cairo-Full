import { Link } from "@tanstack/react-router";
import { ArrowRight, BedDouble, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LtrValue } from "@/features/hotel-site/components/ltr-value";
import { SkeletonImage } from "@/features/hotel-site/components/skeleton-image";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { formatDateForMessage } from "@/lib/booking-dates";
import type { BookingStatus, BookingSummary } from "@/lib/bookings";
import {
  daysFrom,
  formatDaysAhead,
  formatNumber,
  formatStayDates,
  groupBookings,
  hotelTodayIso,
  stayNights,
  stayState,
} from "@/lib/stays";
import { photoSurface, surface, surfaceHover } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { bookingHelpUrl } from "@/lib/whatsapp";
import { AccountCard } from "./account-card";
import { bookingPhoto, useBookingRoomName } from "./booking-room";
import { BookingStatusBadge } from "./booking-status-badge";

/** The nearest stay, with everything needed before arriving. */
function NextStayCard({ booking, today }: { booking: BookingSummary; today: string }) {
  const { t, locale } = useSiteCopy("account");
  const roomName = useBookingRoomName();
  const photo = bookingPhoto(booking.room_id);
  const whatsapp = bookingHelpUrl(locale, booking.reference_code);
  const daysAhead = booking.check_in ? daysFrom(today, booking.check_in) : null;
  const started = daysAhead !== null && daysAhead < 0;
  const nights = stayNights(booking);
  const facts: [string, string][] = [
    [
      t("bookings.detail.checkIn"),
      booking.check_in ? formatDateForMessage(booking.check_in, locale) : t("bookings.dateUnknown"),
    ],
    [
      t("bookings.detail.checkOut"),
      booking.check_out
        ? formatDateForMessage(booking.check_out, locale)
        : t("bookings.dateUnknown"),
    ],
  ];
  if (nights) facts.push([t("bookings.nights"), formatNumber(nights, locale)]);
  if (booking.guests) {
    facts.push([t("bookings.detail.guests"), formatNumber(booking.guests, locale)]);
  }

  return (
    <Card className="grid overflow-hidden md:grid-cols-[2fr_3fr]">
      {photo ? (
        <div className="relative h-48 bg-muted md:h-auto">
          <SkeletonImage
            url={photo.url}
            usage="roomCard"
            alt=""
            width="1280"
            height="960"
            loading="eager"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      ) : null}
      <div className={cn("grid gap-5 p-5 sm:p-6", !photo && "md:col-span-2")}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">
              {started ? t("bookings.current") : t("bookings.next")}
              {daysAhead !== null && daysAhead >= 0
                ? ` ${formatDaysAhead(daysAhead, locale)}`
                : null}
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold leading-tight text-foreground">
              {roomName(booking)}
            </h2>
          </div>
          <BookingStatusBadge state={booking.status} />
        </div>
        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-muted/50 p-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-semibold text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm leading-6 text-muted-foreground">
          {t(`statusNote.${booking.status}` as `statusNote.${BookingStatus}`)}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="grow sm:grow-0">
            <Link to="/account/bookings/$reference" params={{ reference: booking.reference_code }}>
              {t("bookings.viewDetails")}
            </Link>
          </Button>
          {whatsapp ? (
            <Button asChild variant="outline" className="grow sm:grow-0">
              <a href={whatsapp} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden="true" />
                {t("bookings.contactHotel")}
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function BookingRow({ booking, today }: { booking: BookingSummary; today: string }) {
  const { t, locale } = useSiteCopy("account");
  const roomName = useBookingRoomName();
  const photo = bookingPhoto(booking.room_id);

  return (
    <Link
      to="/account/bookings/$reference"
      params={{ reference: booking.reference_code }}
      className={cn(
        surface,
        surfaceHover,
        "group flex items-center gap-4 p-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:p-4",
      )}
    >
      <span className={cn(photoSurface, "grid size-20 shrink-0 place-items-center rounded-xl")}>
        {photo ? (
          <SkeletonImage
            url={photo.url}
            usage="roomCard"
            thumbOnly
            alt=""
            width="320"
            height="240"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <BedDouble className="size-6 text-muted-foreground" aria-hidden="true" />
        )}
      </span>
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-foreground">{roomName(booking)}</span>
          <BookingStatusBadge state={stayState(booking, today)} />
        </span>
        <span className="text-sm text-muted-foreground">
          {formatStayDates(booking, locale) ?? t("bookings.dateUnknown")}
        </span>
        <LtrValue className="justify-self-start text-xs text-muted-foreground">
          {booking.reference_code}
        </LtrValue>
      </span>
      <ArrowRight
        className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary rtl:-scale-x-100"
        aria-hidden="true"
      />
    </Link>
  );
}

function BookingList({
  title,
  bookings,
  today,
}: {
  title: string;
  bookings: BookingSummary[];
  today: string;
}) {
  if (bookings.length === 0) return null;
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl font-semibold text-foreground">{title}</h2>
      <ul className="grid gap-3">
        {bookings.map((booking) => (
          <li key={booking.reference_code}>
            <BookingRow booking={booking} today={today} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BookingsPanel({
  bookings,
  failed,
  onRetry,
}: {
  bookings: BookingSummary[];
  failed: boolean;
  onRetry: () => void;
}) {
  const { t } = useSiteCopy("account");

  if (failed) {
    return (
      <Card className="grid gap-4 p-5 sm:p-6">
        <p role="alert" className="text-sm text-destructive">
          {t("bookings.error")}
        </p>
        <Button type="button" variant="outline" className="w-fit" onClick={onRetry}>
          {t("bookings.retry")}
        </Button>
      </Card>
    );
  }

  if (bookings.length === 0) {
    return (
      <AccountCard title={t("bookings.empty")} body={t("bookings.emptyBody")}>
        <Button asChild className="w-fit">
          <Link to="/booking">{t("bookings.emptyCta")}</Link>
        </Button>
      </AccountCard>
    );
  }

  const today = hotelTodayIso();
  const { next, upcoming, past } = groupBookings(bookings, today);

  return (
    <div className="grid gap-8">
      {next ? <NextStayCard booking={next} today={today} /> : null}
      <BookingList title={t("bookings.upcoming")} bookings={upcoming} today={today} />
      <BookingList title={t("bookings.past")} bookings={past} today={today} />
    </div>
  );
}
