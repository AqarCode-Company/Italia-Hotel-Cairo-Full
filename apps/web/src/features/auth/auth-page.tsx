import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { pageSpacing } from "@/lib/surfaces";
import { Container } from "@/features/hotel-site/components/container";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { authConfigured, googleAuthEnabled } from "@/lib/auth/env";
import { classifyMagicLinkError, requestMagicLink, type AuthMode } from "@/lib/auth/magic-link";
import { cn } from "@/lib/utils";

export type { AuthMode };
type Status = "idle" | "pending" | "sent";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESEND_COOLDOWN_SECONDS = 60;

function callbackUrl(next: string) {
  const origin = window.location.origin;
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.19-1.79 4.13-1.15 1.15-2.93 2.4-6.05 2.4-4.83 0-8.6-3.89-8.6-8.72s3.77-8.72 8.6-8.72c2.6 0 4.51 1.03 5.91 2.35l2.31-2.31C18.75 1.44 16.13 0 12.48 0 5.87 0 .31 5.39.31 12s5.56 12 12.17 12c3.57 0 6.27-1.17 8.37-3.36 2.16-2.16 2.84-5.21 2.84-7.67 0-.76-.05-1.47-.17-2.05H12.48z"
      />
    </svg>
  );
}

export function AuthPage({ initialMode, next }: { initialMode: AuthMode; next: string }) {
  const { t } = useSiteCopy("auth");
  const configured = authConfigured();
  const googleEnabled = configured && googleAuthEnabled();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStatus("idle");
    setEmailError(null);
    setFormError(null);
  };

  const sendMagicLink = async (address: string) => {
    const client = getAuthBrowserClient();
    if (!client) {
      setStatus("idle");
      setFormError(t("errors.unavailable"));
      return;
    }
    setStatus("pending");
    setEmailError(null);
    setFormError(null);
    try {
      const { error } = await requestMagicLink(client, {
        email: address,
        mode,
        redirectTo: callbackUrl(next),
      });
      if (error) {
        // A sign-in attempt (`shouldCreateUser: false`) that answers with an error is the
        // expected outcome when the email has no eligible account; keep the same neutral
        // confirmation instead of a visible failure so the response cannot be used to
        // enumerate registered emails. Rate limits and mail-delivery failures are
        // independent of the address, so they stay visible and actionable.
        const failure = classifyMagicLinkError(mode, error);
        if (failure === "neutral") {
          setSentTo(address);
          setStatus("sent");
          setCooldown(RESEND_COOLDOWN_SECONDS);
          return;
        }
        setStatus("idle");
        setFormError(
          failure === "rateLimited"
            ? t("errors.rateLimited")
            : failure === "emailFailed"
              ? t("errors.sendFailed")
              : t("errors.generic"),
        );
        return;
      }
      setSentTo(address);
      setStatus("sent");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      // The request can reject outright (timeout, offline); never strand the form in pending.
      setStatus("idle");
      setFormError(t("errors.generic"));
    }
  };

  const submitEmail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const address = email.trim();
    if (!EMAIL_PATTERN.test(address)) {
      setEmailError(t("errors.email"));
      return;
    }
    void sendMagicLink(address);
  };

  const resend = () => {
    if (cooldown > 0) return;
    void sendMagicLink(sentTo);
  };

  const continueWithGoogle = async () => {
    const client = getAuthBrowserClient();
    if (!client) {
      setFormError(t("errors.unavailable"));
      return;
    }
    setStatus("pending");
    setEmailError(null);
    setFormError(null);
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl(next) },
      });
      if (error) {
        setStatus("idle");
        setFormError(t("errors.generic"));
      }
    } catch {
      // The redirect can fail (timeout, offline); never strand the form in pending.
      setStatus("idle");
      setFormError(t("errors.generic"));
    }
  };

  return (
    <Container className={pageSpacing}>
      <div className="mx-auto w-full max-w-md">
        <Card className="rounded-3xl border-border bg-card shadow-soft">
          <CardContent className="p-6 sm:p-8">
            {!configured ? (
              <div className="grid gap-3 text-center">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {t("meta.title")}
                </h1>
                <p className="text-sm leading-6 text-muted-foreground">{t("notice.unavailable")}</p>
                <Button asChild variant="outline" className="mt-2 min-h-11 rounded-full px-5">
                  <Link to="/">{t("notice.backHome")}</Link>
                </Button>
              </div>
            ) : status === "sent" ? (
              <div className="grid gap-3 text-center">
                <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
                  <MailCheck className="size-6" aria-hidden="true" />
                </span>
                <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {t("magicLink.sentTitle")}
                </h1>
                <p className="text-sm leading-6 text-muted-foreground">
                  {mode === "signin"
                    ? t("magicLink.sentBodyNeutral")
                    : t("magicLink.sentBody", { email: sentTo })}
                </p>
                <Button
                  type="button"
                  className="mt-2 min-h-11 rounded-full px-5"
                  disabled={cooldown > 0}
                  onClick={resend}
                >
                  {cooldown > 0
                    ? t("magicLink.resendIn", { seconds: cooldown })
                    : t("magicLink.resend")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 rounded-full"
                  onClick={() => {
                    setStatus("idle");
                    setEmailError(null);
                    setFormError(null);
                  }}
                >
                  {t("magicLink.changeEmail")}
                </Button>
              </div>
            ) : (
              <div className="grid gap-6">
                <div className="grid gap-2 text-center">
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                    {mode === "signin" ? t("title.signIn") : t("title.createAccount")}
                  </h1>
                  <p className="text-sm leading-6 text-muted-foreground">{t("subtitle")}</p>
                </div>

                <div
                  role="group"
                  aria-label={t("meta.title")}
                  className="grid grid-cols-2 gap-1 rounded-full border border-border bg-muted/60 p-1"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    aria-pressed={mode === "signin"}
                    className={cn(
                      "min-h-10 rounded-full",
                      mode === "signin"
                        ? "bg-card text-foreground shadow-soft hover:bg-card"
                        : "text-muted-foreground",
                    )}
                    onClick={() => switchMode("signin")}
                  >
                    {t("tabs.signIn")}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-pressed={mode === "signup"}
                    className={cn(
                      "min-h-10 rounded-full",
                      mode === "signup"
                        ? "bg-card text-foreground shadow-soft hover:bg-card"
                        : "text-muted-foreground",
                    )}
                    onClick={() => switchMode("signup")}
                  >
                    {t("tabs.createAccount")}
                  </Button>
                </div>

                {formError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {formError}
                  </p>
                ) : null}

                <form className="grid gap-4" onSubmit={submitEmail} noValidate>
                  <FormField
                    id="auth-email"
                    label={t("email.label")}
                    error={emailError ?? undefined}
                    hint={t("email.hint")}
                  >
                    <Input
                      id="auth-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder={t("email.placeholder")}
                      value={email}
                      aria-invalid={emailError ? true : undefined}
                      onChange={(event) => setEmail(event.target.value)}
                      disabled={status === "pending"}
                      className="min-h-11 rounded-xl"
                    />
                  </FormField>
                  <Button
                    type="submit"
                    className="min-h-11 rounded-full px-5"
                    disabled={status === "pending"}
                  >
                    {status === "pending" ? t("magicLink.pending") : t("magicLink.submit")}
                  </Button>
                </form>

                {googleEnabled ? (
                  <>
                    <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground">
                      <span className="h-px flex-1 bg-border" aria-hidden="true" />
                      <span>{t("divider")}</span>
                      <span className="h-px flex-1 bg-border" aria-hidden="true" />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 rounded-full px-5"
                      disabled={status === "pending"}
                      onClick={() => void continueWithGoogle()}
                    >
                      <GoogleMark />
                      <span>{t("google.submit")}</span>
                    </Button>
                  </>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
