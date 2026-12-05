import { useEffect, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { authPageHead } from "@/features/auth/auth-head";
import { useAuthSession } from "@/features/auth/session-hooks";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { formatDateForMessage } from "@/lib/booking-dates";
import { loadMyBookings } from "@/lib/bookings";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";

export const Route = createFileRoute("/account")({
  beforeLoad: async ({ context }) => {
    const user = requireSessionUser(context.user ?? (await getSessionUser()));
    // Claim inquiries that match the confirmed email, then list, so a guest
    // who just signed in sees their booking on the first render.
    const bookings = await loadMyBookings();
    return { user, bookings };
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  pendingComponent: AccountPending,
  component: AccountPage,
});

function AccountPending() {
  const { t } = useSiteCopy("auth");
  return (
    <Container className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-2xl">
        <Card className="rounded-3xl border-border bg-card shadow-soft">
          <CardContent className="grid gap-3 p-6 sm:p-8" aria-busy="true">
            <p className="text-sm leading-6 text-muted-foreground">
              {t("account.bookingsLoading")}
            </p>
            <div className="h-20 animate-pulse rounded-2xl bg-muted/60" aria-hidden="true" />
            <div className="h-20 animate-pulse rounded-2xl bg-muted/60" aria-hidden="true" />
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

function AccountPage() {
  const { user, bookings } = Route.useRouteContext();
  const { user: sessionUser, signOut } = useAuthSession();
  const { t, locale } = useSiteCopy("auth");
  const queryClient = useQueryClient();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  // A sign-out in another tab clears the cache before leaving the page so the
  // next visitor in this tab never sees the previous guest's rows.
  useEffect(() => {
    if (pending || sessionUser !== null) return;
    queryClient.clear();
    window.location.assign("/");
  }, [pending, queryClient, sessionUser]);

  const handleSignOut = async () => {
    setPending(true);
    setSignOutFailed(false);
    const signedOut = await signOut();
    if (!signedOut) {
      // Keep the page as-is: the persisted session is still valid.
      setPending(false);
      setSignOutFailed(true);
      return;
    }
    queryClient.clear();
    // Full navigation ensures the server-rendered header is signed out too.
    window.location.assign("/");
  };

  return (
    <Container className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-2xl">
        <Card className="rounded-3xl border-border bg-card shadow-soft">
          <CardContent className="grid gap-4 p-6 sm:p-8">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              {t("account.heading")}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">{t("account.subtitle")}</p>
            <div className="rounded-2xl border border-border bg-muted/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground">
                {t("account.signedInAs")}
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-foreground" dir="ltr">
                {user.email ?? user.id}
              </p>
            </div>
            {signOutFailed ? (
              <p role="alert" className="text-sm text-destructive">
                {t("account.signOutError")}
              </p>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="min-h-11 rounded-full px-5"
              disabled={pending}
              onClick={() => void handleSignOut()}
            >
              {pending ? t("account.signingOut") : t("account.signOut")}
            </Button>
          </CardContent>
        </Card>

        <section className="mt-8" aria-labelledby="bookings-heading">
          <h2
            id="bookings-heading"
            className="font-display text-xl font-semibold tracking-tight text-foreground"
          >
            {t("account.bookingsHeading")}
          </h2>
          {bookings.failed ? (
            <div className="mt-4 grid gap-3 rounded-2xl border border-border bg-card p-5">
              <p role="alert" className="text-sm text-destructive">
                {t("account.bookingsError")}
              </p>
              <Button
                type="button"
                variant="outline"
                className="min-h-11 w-fit rounded-full px-5"
                onClick={() => void router.invalidate()}
              >
                {t("account.bookingsRetry")}
              </Button>
            </div>
          ) : bookings.bookings.length === 0 ? (
            <div className="mt-4 grid gap-3 rounded-2xl border border-border bg-card p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                {t("account.bookingsEmpty")}
              </p>
              <Button asChild variant="outline" className="min-h-11 w-fit rounded-full px-5">
                <Link to="/contact">{t("account.bookingsEmptyCta")}</Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {bookings.bookings.map((booking) => (
                <li
                  key={booking.reference_code}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-foreground" dir="ltr">
                      {booking.reference_code}
                    </p>
                    <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                      {t(`account.status.${booking.status}`)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {booking.check_in
                      ? formatDateForMessage(booking.check_in, locale)
                      : t("account.dateUnknown")}
                    {" → "}
                    {booking.check_out
                      ? formatDateForMessage(booking.check_out, locale)
                      : t("account.dateUnknown")}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.guests === 1
                      ? t("account.guestsCount", { count: booking.guests })
                      : t("account.guestsCountPlural", { count: booking.guests ?? 0 })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Container>
  );
}
