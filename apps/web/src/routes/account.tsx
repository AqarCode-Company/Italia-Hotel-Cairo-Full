import { useEffect, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { pageSpacing } from "@/lib/surfaces";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { authPageHead } from "@/features/auth/auth-head";
import { useAuthSession } from "@/features/auth/session-hooks";
import { AccountHeader } from "@/features/account/account-header";
import { AccountTabStrip } from "@/features/account/account-tabs";
import { handleAccountTabKey } from "@/features/account/tab-keyboard";
import { BookingsPanel } from "@/features/account/bookings-panel";
import { NotificationsPanel } from "@/features/account/notifications-panel";
import { PersonalPanel } from "@/features/account/personal-panel";
import { PrivacyPanel } from "@/features/account/privacy-panel";
import { SecurityPanel } from "@/features/account/security-panel";
import { StayWifiCard } from "@/features/account/stay-wifi-card";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { getDirection } from "@/i18n/config";
import { loadAccount, claimGuestInquiries, type AccountHeaderData } from "@/lib/account-data";
import { parseAccountTab, type AccountTab } from "@/lib/account-profile";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";

// One claim per signed-in guest per app session: claim_inquiries is idempotent,
// but it fires notification triggers, so the client must not repeat it on every
// account load.
const claimedUsers = new Set<string>();

export const Route = createFileRoute("/account")({
  validateSearch: (search: Record<string, unknown>): { tab?: AccountTab } => {
    const raw = search["tab"];
    return raw === undefined ? {} : { tab: parseAccountTab(raw) };
  },
  beforeLoad: async ({ context }) => {
    const user = requireSessionUser(context.user ?? (await getSessionUser()));
    // ensure_guest_profile and every tab read run under this visitor's own
    // session inside loadAccount; the inquiry claim is a separate POST.
    const account = await loadAccount();
    return { user, account };
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  pendingComponent: AccountPending,
  component: AccountPage,
});

function AccountPending() {
  const { t } = useSiteCopy("account");
  return (
    <Container className={pageSpacing}>
      <div className="mx-auto w-full max-w-3xl">
        <Card className="rounded-3xl border-border bg-card shadow-soft">
          <CardContent className="grid gap-3 p-6 sm:p-8" aria-busy="true">
            <p className="text-sm leading-6 text-muted-foreground">{t("loading")}</p>
            <div className="h-16 w-16 animate-pulse rounded-full bg-muted/60" aria-hidden="true" />
            <div className="h-10 animate-pulse rounded-full bg-muted/60" aria-hidden="true" />
            <div className="h-24 animate-pulse rounded-2xl bg-muted/60" aria-hidden="true" />
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

function AccountPage() {
  const { account } = Route.useRouteContext();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: sessionUser } = useAuthSession();
  const { t, locale } = useSiteCopy("account");
  const [header, setHeader] = useState<AccountHeaderData | null>(account.header);
  const selected = tab ?? "bookings";
  const direction = getDirection(locale);

  useEffect(() => {
    setHeader(account.header);
  }, [account.header]);

  // Cross-tab sign-out: clear cached data before leaving so the next visitor
  // in this tab never sees the previous guest's rows.
  useEffect(() => {
    if (sessionUser !== null) return;
    queryClient.clear();
    window.location.assign("/");
  }, [queryClient, sessionUser]);

  // First authenticated load: claim the guest's matching inquiries once, then
  // refresh so the bookings list includes anything just attached.
  useEffect(() => {
    if (!sessionUser || claimedUsers.has(sessionUser.id)) return;
    claimedUsers.add(sessionUser.id);
    void claimGuestInquiries()
      .then((result) => {
        if (result.ok && result.claimed > 0) void router.invalidate();
      })
      .catch(() => {
        // The guard stays set: the claim is retried on the next app session.
      });
  }, [router, sessionUser]);

  const selectTab = (next: AccountTab) => {
    void navigate({ to: "/account", search: { tab: next }, replace: true });
  };

  const retry = () => {
    void router.invalidate();
  };

  if (account.failed || !header) {
    return (
      <Container className={pageSpacing}>
        <div className="mx-auto grid w-full max-w-md gap-4 rounded-3xl border border-border bg-card p-6 text-center sm:p-8">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {t("pageError.title")}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">{t("pageError.body")}</p>
          <Button className="mx-auto min-h-11 rounded-full px-5" onClick={retry}>
            {t("pageError.retry")}
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <Container className={pageSpacing}>
      <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-8">
        <AccountHeader header={header} />

        <div>
          <AccountTabStrip selected={selected} onSelect={selectTab} />
          <div
            id={`account-panel-${selected}`}
            role="tabpanel"
            aria-labelledby={`account-tab-${selected}`}
            tabIndex={0}
            onKeyDown={(event) => handleAccountTabKey(event, selected, direction, selectTab)}
            className="mt-6 rounded-2xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {selected === "bookings" ? (
              <div className="grid gap-3">
                {account.wifi ? <StayWifiCard wifi={account.wifi} /> : null}
                <BookingsPanel
                  bookings={account.bookings}
                  failed={account.bookingsFailed}
                  onRetry={retry}
                />
              </div>
            ) : null}
            {selected === "personal" ? (
              <PersonalPanel
                profile={header.profile}
                avatarUrl={header.avatarUrl}
                onProfileSaved={(profile) =>
                  setHeader((current) =>
                    current
                      ? {
                          ...current,
                          profile: {
                            ...current.profile,
                            display_name: profile.display_name,
                            phone: profile.phone,
                            country: profile.country,
                          },
                        }
                      : current,
                  )
                }
                onAvatarSaved={(avatarPath, avatarUrl) =>
                  setHeader((current) =>
                    current
                      ? {
                          ...current,
                          avatarUrl,
                          profile: { ...current.profile, avatar_path: avatarPath },
                        }
                      : current,
                  )
                }
              />
            ) : null}
            {selected === "security" ? <SecurityPanel /> : null}
            {selected === "notifications" ? <NotificationsPanel /> : null}
            {selected === "privacy" ? (
              <PrivacyPanel deletionRequest={account.deletionRequest} />
            ) : null}
          </div>
        </div>
      </div>
    </Container>
  );
}
