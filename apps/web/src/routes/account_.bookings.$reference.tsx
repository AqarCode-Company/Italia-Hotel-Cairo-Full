import type { ReactNode } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ArrowRight, MapPin, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountCard } from "@/features/account/account-card";
import { bookingPhoto, useBookingRoomName } from "@/features/account/booking-room";
import { BookingStatusBadge } from "@/features/account/booking-status-badge";
import { authPageHead } from "@/features/auth/auth-head";
import { Container } from "@/features/hotel-site/components/container";
import { LtrValue } from "@/features/hotel-site/components/ltr-value";
import { SkeletonImage } from "@/features/hotel-site/components/skeleton-image";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { formatAccountTimestamp } from "@/lib/account-profile";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";
import { formatDateForMessage } from "@/lib/booking-dates";
import { loadBookingDetail, type BookingDetail } from "@/lib/bookings";
import { formatNumber, hotelTodayIso, stayNights, stayState, type StayState } from "@/lib/stays";
import { pageSpacing, photoSurface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { bookingHelpUrl } from "@/lib/whatsapp";

export const Route = createFileRoute("/account_/bookings/$reference")({
  beforeLoad: async ({ context }) => ({
    user: requireSessionUser(context.user ?? (await getSessionUser())),
  }),
  // A reference that is not this guest's returns null, exactly like a
  // reference that does not exist.
  loader: ({ params }) => loadBookingDetail({ data: { reference: params.reference } }),
  staleTime: 60_000,
  preloadStaleTime: 30_000,
  pendingMs: 100,
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  pendingComponent: BookingPending,
  component: BookingDetailPage,
});

function DetailLayout({ children }: { children: ReactNode }) {
  const { t } = useSiteCopy("account");
  return (
    <Container className={pageSpacing}>
      <div className="mx-auto grid w-full max-w-3xl gap-6">
        <Button asChild variant="link" className="w-fit px-0">
          <Link to="/account" search={{ tab: "bookings" }}>
            <ArrowRight className="-scale-x-100 rtl:scale-x-100" aria-hidden="true" />
            {t("bookings.detail.back")}
          </Link>
        </Button>
        {children}
      </div>
    </Container>
  );
}

function BookingPending() {
  const { t } = useSiteCopy("account");
  return (
    <DetailLayout>
      <p role="status" className="sr-only">
        {t("loading")}
      </p>
      <Skeleton className="h-56 rounded-2xl" aria-hidden="true" />
      <Skeleton className="h-80 rounded-2xl" aria-hidden="true" />
    </DetailLayout>
  );
}

function BookingDetailPage() {
  const { booking, failed } = Route.useLoaderData();
  const router = useRouter();
  const { t } = useSiteCopy("account");

  return (
    <DetailLayout>
      {failed ? (
        <Card className="grid gap-4 p-5 sm:p-6">
          <p role="alert" className="text-sm text-destructive">
            {t("bookings.error")}
          </p>
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            onClick={() => void router.invalidate()}
          >
            {t("bookings.retry")}
          </Button>
        </Card>
      ) : booking ? (
        <BookingContent booking={booking} />
      ) : (
        <Card className="grid gap-2 p-5 sm:p-6">
          <h1 className="font-display text-2xl font-semibold text-foreground">
            {t("bookings.detail.notFoundTitle")}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {t("bookings.detail.notFoundBody")}
          </p>
        </Card>
      )}
    </DetailLayout>
  );
}

function BookingContent({ booking }: { booking: BookingDetail }) {
  const { t, locale } = useSiteCopy("account");
  const roomName = useBookingRoomName();
  const photo = bookingPhoto(booking.room_id);
  const whatsapp = bookingHelpUrl(locale, booking.reference_code);
  const nights = stayNights(booking);
  const state = stayState(booking, hotelTodayIso());
  const day = (value: string | null) =>
    value ? formatDateForMessage(value, locale) : t("bookings.dateUnknown");
  const ltr = (value: string | null) => value && <LtrValue>{value}</LtrValue>;

  const rows: [string, ReactNode][] = [
    [t("bookings.detail.checkIn"), day(booking.check_in)],
    [t("bookings.detail.checkOut"), day(booking.check_out)],
    [t("bookings.nights"), nights && formatNumber(nights, locale)],
    [t("bookings.detail.guests"), booking.guests && formatNumber(booking.guests, locale)],
    [t("bookings.detail.arrival"), booking.arrival_time],
    [
      t("bookings.detail.quote"),
      booking.quoted_amount !== null &&
        `${formatNumber(booking.quoted_amount, locale)} ${booking.quoted_currency ?? ""}`.trim(),
    ],
    [t("bookings.detail.name"), booking.guest_name],
    [t("bookings.detail.phone"), ltr(booking.contact_phone)],
    [t("bookings.detail.email"), ltr(booking.contact_email)],
    [
      t("bookings.detail.nationality"),
      booking.nationality_group &&
        (booking.nationality_group === "egyptian"
          ? t("bookings.detail.egyptian")
          : t("bookings.detail.foreign")),
    ],
    [t("bookings.detail.notes"), booking.notes],
    [t("bookings.detail.createdAt"), formatAccountTimestamp(booking.created_at, locale)],
  ];

  return (
    <>
      {photo ? (
        <div className={cn(photoSurface, "h-56 sm:h-72")}>
          <SkeletonImage
            url={photo.url}
            usage="editorial"
            alt=""
            width="1280"
            height="960"
            loading="eager"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      ) : null}
      <Card className="grid gap-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <h1 className="font-display text-3xl font-semibold leading-tight text-foreground">
              {roomName(booking)}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("bookings.detail.heading", { reference: booking.reference_code })}
            </p>
          </div>
          <BookingStatusBadge state={state} />
        </div>
        <p className="text-sm leading-6 text-foreground">
          {t(`statusNote.${state}` as `statusNote.${StayState}`)}
        </p>
        <dl className="grid gap-x-8 gap-y-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
          {rows
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold text-foreground">
                  {value}
                </dd>
              </div>
            ))}
        </dl>
      </Card>
      <AccountCard title={t("bookings.detail.help")} body={t("bookings.contactHint")}>
        <div className="flex flex-wrap gap-2">
          {whatsapp ? (
            <Button asChild>
              <a href={whatsapp} target="_blank" rel="noreferrer">
                <MessageCircle aria-hidden="true" />
                {t("bookings.contactHotel")}
              </a>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <Link to="/location">
              <MapPin aria-hidden="true" />
              {t("bookings.directions")}
            </Link>
          </Button>
        </div>
      </AccountCard>
    </>
  );
}
