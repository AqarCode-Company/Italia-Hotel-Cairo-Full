import { useEffect } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AccountHeader } from "@/features/account/account-header";
import { accountLayout, AccountPending } from "@/features/account/account-pending";
import { AccountTabStrip } from "@/features/account/account-tabs";
import { BookingsPanel } from "@/features/account/bookings-panel";
import { NotificationsPanel } from "@/features/account/notifications-panel";
import { PersonalPanel } from "@/features/account/personal-panel";
import { DataCopyCard, DeleteAccountCard } from "@/features/account/privacy-cards";
import { SecurityPanel } from "@/features/account/security-panel";
import { StayWifiCard } from "@/features/account/stay-wifi-card";
import { authPageHead } from "@/features/auth/auth-head";
import { useAuthSession } from "@/features/auth/session-hooks";
import { Container } from "@/features/hotel-site/components/container";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { claimGuestInquiries, loadAccount } from "@/lib/account-data";
import { parseAccountTab, type AccountTab } from "@/lib/account-profile";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";
import { pageSpacing } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

// One claim per signed-in guest per app session: claim_inquiries is idempotent,
// but it fires notification triggers, so the client must not repeat it on every
// account load.
const claimedUsers = new Set<string>();

export const Route = createFileRoute("/account")({
  validateSearch: (search: Record<string, unknown>): { tab?: AccountTab } => {
    const raw = search["tab"];
    return raw === undefined ? {} : { tab: parseAccountTab(raw) };
  },
  beforeLoad: async ({ context }) => ({
    user: requireSessionUser(context.user ?? (await getSessionUser())),
  }),
  // The tab lives in the URL but does not change this data, so switching tabs
  // shows the loaded account at once instead of asking the server again.
  loader: () => loadAccount(),
  staleTime: 60_000,
  preloadStaleTime: 30_000,
  pendingMs: 100,
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  pendingComponent: AccountPending,
  component: AccountPage,
});

function AccountPage() {
  const account = Route.useLoaderData();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user: sessionUser } = useAuthSession();
  const { t } = useSiteCopy("account");
  const selected = tab ?? "bookings";
  const { header } = account;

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
    void navigate({ search: { tab: next }, replace: true, resetScroll: false });
  };

  const reload = () => router.invalidate({ sync: true });

  if (account.failed || !header) {
    return (
      <Container className={pageSpacing}>
        <Card className="mx-auto grid w-full max-w-md gap-4 p-6 text-center sm:p-8">
          <h1 className="font-display text-2xl font-semibold text-foreground">
            {t("pageError.title")}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">{t("pageError.body")}</p>
          <Button className="mx-auto" onClick={() => void reload()}>
            {t("pageError.retry")}
          </Button>
        </Card>
      </Container>
    );
  }

  return (
    <Container className={cn(pageSpacing, accountLayout)}>
      <Card className="grid gap-5 p-4 lg:sticky lg:top-28 lg:p-5">
        <AccountHeader header={header} />
        <AccountTabStrip selected={selected} onSelect={selectTab} />
      </Card>

      <div
        id="account-panel"
        role="tabpanel"
        aria-labelledby={`account-tab-${selected}`}
        className="grid min-w-0 gap-6"
      >
        {selected === "bookings" ? (
          <>
            {account.wifi ? <StayWifiCard wifi={account.wifi} /> : null}
            <BookingsPanel
              bookings={account.bookings}
              failed={account.bookingsFailed}
              onRetry={() => void reload()}
            />
          </>
        ) : null}
        {selected === "notifications" ? <NotificationsPanel /> : null}
        {selected === "personal" ? (
          <PersonalPanel
            profile={header.profile}
            email={header.email}
            avatarUrl={header.avatarUrl}
            onSaved={reload}
          />
        ) : null}
        {selected === "security" ? (
          <>
            <SecurityPanel email={header.email} signInMethods={header.signInMethods} />
            <DataCopyCard email={header.email} bookings={account.bookings} />
            <DeleteAccountCard request={account.deletionRequest} onRequested={reload} />
          </>
        ) : null}
      </div>
    </Container>
  );
}
