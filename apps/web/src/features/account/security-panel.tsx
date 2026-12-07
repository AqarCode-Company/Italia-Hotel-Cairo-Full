import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { updateAccountEmail } from "@/lib/account-data";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { signOutEverywhere } from "@/lib/auth/sign-out";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

type EmailResult = "sent" | "invalid" | "error" | null;

export function SecurityPanel() {
  const { t } = useSiteCopy("account");
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [emailPending, setEmailPending] = useState(false);
  const [emailResult, setEmailResult] = useState<EmailResult>(null);
  const [signOutPending, setSignOutPending] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  const changeEmail = async () => {
    setEmailPending(true);
    setEmailResult(null);
    const result = await updateAccountEmail({ data: { email } });
    setEmailPending(false);
    if (result.ok) {
      setEmailResult("sent");
      setEmail("");
      return;
    }
    setEmailResult(result.reason === "invalid" ? "invalid" : "error");
  };

  const signOutAll = async () => {
    setSignOutPending(true);
    setSignOutFailed(false);
    const signedOut = await signOutEverywhere(getAuthBrowserClient());
    if (!signedOut) {
      setSignOutPending(false);
      setSignOutFailed(true);
      return;
    }
    queryClient.clear();
    // Full navigation so the server-rendered header is signed out too.
    window.location.assign("/");
  };

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("security.heading")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("security.noPassword")}</p>
        <Link
          to="/login"
          className="inline-flex min-h-11 w-fit items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("security.signInOptions")}
        </Link>
      </section>

      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("security.emailHeading")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("security.emailBody")}</p>
        <FormField id="security-email" label={t("security.emailLabel")}>
          <Input
            id="security-email"
            type="email"
            autoComplete="email"
            value={email}
            placeholder={t("security.emailPlaceholder")}
            onChange={(event) => setEmail(event.target.value)}
            className="min-h-11 rounded-xl"
          />
        </FormField>
        {emailResult === "sent" ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("security.emailSent")}
          </p>
        ) : null}
        {emailResult === "invalid" ? (
          <p role="alert" className="text-sm text-destructive">
            {t("security.emailInvalid")}
          </p>
        ) : null}
        {emailResult === "error" ? (
          <p role="alert" className="text-sm text-destructive">
            {t("security.emailError")}
          </p>
        ) : null}
        <Button
          type="button"
          className="min-h-11 w-fit rounded-full px-5"
          disabled={emailPending}
          onClick={() => void changeEmail()}
        >
          {emailPending ? t("security.emailSending") : t("security.emailSave")}
        </Button>
      </section>

      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        {signOutFailed ? (
          <p role="alert" className="text-sm text-destructive">
            {t("security.signOutAllError")}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-fit rounded-full px-5"
          disabled={signOutPending}
          onClick={() => void signOutAll()}
        >
          {signOutPending ? t("security.signingOutAll") : t("security.signOutAll")}
        </Button>
      </section>
    </div>
  );
}
