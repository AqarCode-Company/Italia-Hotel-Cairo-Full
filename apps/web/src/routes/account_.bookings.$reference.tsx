import { createFileRoute, Link, useRouter } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { pageSpacing } from "@/lib/surfaces";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { authPageHead } from "@/features/auth/auth-head";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { formatDateForMessage } from "@/lib/booking-dates";
import { loadBookingDetail } from "@/lib/bookings";
import { formatAccountTimestamp } from "@/lib/account-profile";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";

export const Route = createFileRoute("/account_/bookings/$reference")({
  beforeLoad: async ({ context, params }) => {
    const user = requireSessionUser(context.user ?? (await getSessionUser()));
    // RLS returns null for a reference that is not this guest's, exactly like
    // a reference that does not exist.
    const detail = await loadBookingDetail({ data: { reference: params.reference } });
    return { user, detail };
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  component: BookingDetailPage,
});

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5 border-b border-border/60 py-2 last:border-b-0 sm:grid-cols-[10rem_1fr] sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm text-foreground">{value}</dd>
    </div>
  );
}

function BookingDetailPage() {
  const { detail } = Route.useRouteContext();
  const router = useRouter();
  const { t, locale } = useSiteCopy("account");
  const booking = detail.booking;

  return (
    <Container className={pageSpacing}>
      <div className="mx-auto grid w-full max-w-2xl gap-5">
        <Link
          to="/account"
          search={{ tab: "bookings" }}
          className="inline-flex min-h-11 w-fit items-center rounded-full px-1 text-sm font-semibold text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("bookings.detail.back")}
        </Link>

        {detail.failed ? (
          <div className="grid gap-3 rounded-2xl border border-border bg-card p-5">
            <p role="alert" className="text-sm text-destructive">
              {t("bookings.error")}
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 w-fit rounded-full px-5"
              onClick={() => void router.invalidate()}
            >
              {t("bookings.retry")}
            </Button>
          </div>
        ) : !booking ? (
          <div className="grid gap-2 rounded-2xl border border-border bg-card p-5">
            <h1 className="font-display text-xl font-semibold text-foreground">
              {t("bookings.detail.notFoundTitle")}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {t("bookings.detail.notFoundBody")}
            </p>
          </div>
        ) : (
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl font-semibold text-foreground">
                {t("bookings.detail.heading", { reference: booking.reference_code })}
              </h1>
              <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {t(`status.${booking.status}` as `status.${typeof booking.status}`)}
              </span>
            </div>
            <dl className="mt-3">
              {booking.room_label ? (
                <DetailRow label={t("bookings.detail.room")} value={booking.room_label} />
              ) : null}
              <DetailRow
                label={t("bookings.detail.checkIn")}
                value={
                  booking.check_in
                    ? formatDateForMessage(booking.check_in, locale)
                    : t("bookings.dateUnknown")
                }
              />
              <DetailRow
                label={t("bookings.detail.checkOut")}
                value={
                  booking.check_out
                    ? formatDateForMessage(booking.check_out, locale)
                    : t("bookings.dateUnknown")
                }
              />
              {booking.guests !== null ? (
                <DetailRow label={t("bookings.detail.guests")} value={String(booking.guests)} />
              ) : null}
              <DetailRow label={t("bookings.detail.name")} value={booking.guest_name} />
              {booking.contact_phone ? (
                <DetailRow label={t("bookings.detail.phone")} value={booking.contact_phone} />
              ) : null}
              {booking.contact_email ? (
                <DetailRow label={t("bookings.detail.email")} value={booking.contact_email} />
              ) : null}
              {booking.arrival_time ? (
                <DetailRow label={t("bookings.detail.arrival")} value={booking.arrival_time} />
              ) : null}
              {booking.nationality_group ? (
                <DetailRow
                  label={t("bookings.detail.nationality")}
                  value={
                    booking.nationality_group === "egyptian"
                      ? t("bookings.detail.egyptian")
                      : t("bookings.detail.foreign")
                  }
                />
              ) : null}
              {booking.notes ? (
                <DetailRow label={t("bookings.detail.notes")} value={booking.notes} />
              ) : null}
              {booking.quoted_amount !== null ? (
                <DetailRow
                  label={t("bookings.detail.quote")}
                  value={`${booking.quoted_amount} ${booking.quoted_currency ?? ""}`.trim()}
                />
              ) : null}
              <DetailRow
                label={t("bookings.detail.createdAt")}
                value={formatAccountTimestamp(booking.created_at, locale)}
              />
            </dl>
          </section>
        )}
      </div>
    </Container>
  );
}
