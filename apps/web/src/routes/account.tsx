import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { authPageHead } from "@/features/auth/auth-head";
import { useAuthSession } from "@/features/auth/session-hooks";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { getSessionUser, requireSessionUser } from "@/lib/auth/session";

export const Route = createFileRoute("/account")({
  beforeLoad: async ({ context }) => {
    const user = context.user ?? (await getSessionUser());
    return { user: requireSessionUser(user) };
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  component: AccountPage,
});

function AccountPage() {
  const { user } = Route.useRouteContext();
  const { signOut } = useAuthSession();
  const { t } = useSiteCopy("auth");
  const [pending, setPending] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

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
    // Full navigation ensures the server-rendered header is signed out too.
    window.location.assign("/");
  };

  return (
    <Container className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-md">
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
            <p className="text-sm leading-6 text-muted-foreground">{t("account.placeholder")}</p>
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
      </div>
    </Container>
  );
}
