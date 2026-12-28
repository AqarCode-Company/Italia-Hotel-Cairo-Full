import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { LtrValue } from "@/features/hotel-site/components/ltr-value";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { updateAccountEmail, type SignInMethod } from "@/lib/account-data";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { signOutEverywhere } from "@/lib/auth/sign-out";
import { AccountCard } from "./account-card";

type EmailResult = "sent" | "invalid" | "error" | null;

export function SecurityPanel({
  email,
  signInMethods,
}: {
  email: string | null;
  signInMethods: SignInMethod[];
}) {
  const { t } = useSiteCopy("account");
  const queryClient = useQueryClient();
  const [newEmail, setNewEmail] = useState("");
  const [emailPending, setEmailPending] = useState(false);
  const [emailResult, setEmailResult] = useState<EmailResult>(null);
  const [signOutPending, setSignOutPending] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const emailError =
    emailResult === "invalid"
      ? t("security.emailInvalid")
      : emailResult === "error"
        ? t("security.emailError")
        : undefined;

  const changeEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailPending(true);
    setEmailResult(null);
    try {
      const result = await updateAccountEmail({ data: { email: newEmail } });
      if (result.ok) setNewEmail("");
      setEmailResult(result.ok ? "sent" : result.reason === "invalid" ? "invalid" : "error");
    } catch {
      setEmailResult("error");
    } finally {
      setEmailPending(false);
    }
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
    <>
      <AccountCard title={t("security.heading")} body={t("security.body")}>
        <ul className="grid gap-2 text-sm text-foreground">
          {/* The emailed link works for every account, whatever it was created with. */}
          {(["google", "email"] as const)
            .filter((method) => method === "email" || signInMethods.includes(method))
            .map((method) => (
              <li key={method} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                {t(`security.methods.${method}` as `security.methods.${SignInMethod}`)}
              </li>
            ))}
        </ul>
        <form className="mt-3 grid gap-4" onSubmit={(event) => void changeEmail(event)} noValidate>
          <div className="grid gap-1">
            <h3 className="font-semibold text-foreground">{t("security.emailHeading")}</h3>
            <p className="max-w-prose text-sm leading-6 text-muted-foreground">
              {t("security.emailBody")}
            </p>
            {email ? (
              <p className="text-sm text-muted-foreground">
                {t("security.currentEmail")}:{" "}
                <LtrValue className="break-all font-semibold text-foreground">{email}</LtrValue>
              </p>
            ) : null}
          </div>
          <FormField
            id="security-email"
            label={t("security.emailLabel")}
            error={emailError}
            className="max-w-md"
          >
            <Input
              id="security-email"
              type="email"
              autoComplete="email"
              value={newEmail}
              placeholder={t("security.emailPlaceholder")}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "security-email-error" : undefined}
              onChange={(event) => {
                setNewEmail(event.target.value);
                setEmailResult(null);
              }}
            />
          </FormField>
          {emailResult === "sent" ? (
            <p role="status" className="text-sm font-semibold text-foreground">
              {t("security.emailSent")}
            </p>
          ) : null}
          <Button
            type="submit"
            variant="outline"
            className="w-fit"
            disabled={emailPending || newEmail.trim() === ""}
          >
            {emailPending ? t("security.emailSending") : t("security.emailSave")}
          </Button>
        </form>
      </AccountCard>

      <AccountCard title={t("security.devicesHeading")} body={t("security.devicesBody")}>
        {signOutFailed ? (
          <p role="alert" className="text-sm text-destructive">
            {t("security.signOutAllError")}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="w-fit"
          disabled={signOutPending}
          onClick={() => void signOutAll()}
        >
          {signOutPending ? t("security.signingOutAll") : t("security.signOutAll")}
        </Button>
      </AccountCard>
    </>
  );
}
