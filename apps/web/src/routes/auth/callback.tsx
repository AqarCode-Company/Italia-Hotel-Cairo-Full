import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { authPageHead } from "@/features/auth/auth-head";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { safeNextPath } from "@/lib/auth/session";

interface AuthCallbackSearch {
  code?: string;
  next?: string;
  error?: string;
  error_description?: string;
}

type FailureReason = "failed" | "missingCode" | "missingVerifier";

// The callback can mount twice in development StrictMode; exchange each code once.
const exchangedCodes = new Set<string>();

export const Route = createFileRoute("/auth/callback")({
  validateSearch: (search: Record<string, unknown>): AuthCallbackSearch => {
    const result: AuthCallbackSearch = {};
    if (typeof search["next"] === "string") result.next = safeNextPath(search["next"]);
    if (typeof search["code"] === "string") result.code = search["code"];
    if (typeof search["error"] === "string") result.error = search["error"];
    if (typeof search["error_description"] === "string") {
      result.error_description = search["error_description"];
    }
    return result;
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const { code, next, error } = Route.useSearch();
  const target = next ?? "/account";
  const { t } = useSiteCopy("auth");
  const [failure, setFailure] = useState<FailureReason | null>(null);

  useEffect(() => {
    if (error) {
      setFailure("failed");
      return;
    }
    if (!code) {
      setFailure("missingCode");
      return;
    }
    if (exchangedCodes.has(code)) return;
    exchangedCodes.add(code);

    const client = getAuthBrowserClient();
    if (!client) {
      setFailure("missingVerifier");
      return;
    }

    void client.auth
      .exchangeCodeForSession(code)
      .then(({ error: exchangeError }) => {
        if (exchangeError) {
          const missingVerifier = /verifier|storage/i.test(exchangeError.message);
          setFailure(missingVerifier ? "missingVerifier" : "failed");
          return;
        }
        // Full page load so the root session loader sees the fresh cookies.
        window.location.replace(safeNextPath(target));
      })
      .catch(() => setFailure("failed"));
  }, [code, error, target]);

  return (
    <Container className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-md">
        <Card className="rounded-3xl border-border bg-card shadow-soft">
          <CardContent className="grid gap-3 p-6 text-center sm:p-8">
            {failure === null ? (
              <>
                <LoaderCircle
                  className="mx-auto size-6 animate-spin text-brand-gold"
                  aria-hidden="true"
                />
                <p className="text-sm leading-6 text-muted-foreground">{t("callback.signingIn")}</p>
              </>
            ) : (
              <>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {t("callback.failedTitle")}
                </h1>
                <p className="text-sm leading-6 text-muted-foreground">
                  {failure === "missingCode"
                    ? t("callback.missingCode")
                    : failure === "missingVerifier"
                      ? t("callback.missingVerifier")
                      : t("callback.failedBody")}
                </p>
                <Button asChild className="mt-2 min-h-11 rounded-full px-5">
                  <Link to="/login" search={{ next: target }}>
                    {t("callback.backToLogin")}
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
