"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MIN_PASSWORD_LENGTH, parseInviteHash, passwordIssue } from "@/lib/invite";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n";

const INPUT = cn(
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
);

export function AcceptInviteForm({ dict }: { dict: Dict }) {
  const t = dict.acceptInvite;
  const router = useRouter();
  const started = useRef(false);
  /* null while the link is checked, "" when it is not usable */
  const [email, setEmail] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const open = async () => {
      const tokens = parseInviteHash(window.location.hash);
      /* Take the tokens out of the address bar and history before anything else. */
      window.history.replaceState(null, "", window.location.pathname);
      if (!tokens) return setEmail("");
      const { data, error: sessionError } = await createClient().auth.setSession(tokens);
      setEmail((!sessionError && data.user?.email) || "");
    };
    open().catch(() => setEmail(""));
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const issue = passwordIssue(password, String(form.get("confirm") ?? ""));
    if (issue) return setError(issue === "short" ? t.errorShort : t.errorMismatch);

    setError(null);
    setPending(true);
    const { error: updateError } = await createClient().auth.updateUser({ password });
    if (updateError) {
      setError(updateError.code === "weak_password" ? t.errorWeak : t.error);
      setPending(false);
      return;
    }
    router.refresh();
    router.push("/overview");
  };

  if (!email) {
    return (
      <p
        role="status"
        className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-soft"
      >
        {email === null ? t.checking : t.invalid}
      </p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft"
    >
      <p className="text-sm text-muted-foreground">
        {t.body}{" "}
        <bdi dir="ltr" className="font-medium text-foreground">
          {email}
        </bdi>
      </p>
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-foreground">
          {t.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          required
          dir="ltr"
          aria-describedby="password-hint"
          className={INPUT}
        />
        <p id="password-hint" className="text-xs text-muted-foreground">
          {t.errorShort}
        </p>
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="confirm" className="text-sm font-medium text-foreground">
          {t.confirm}
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          dir="ltr"
          className={INPUT}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={cn(
          "mt-1 h-10 w-full rounded-full bg-primary text-sm font-semibold text-primary-foreground",
          "shadow-gold transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        {pending ? t.submitting : t.submit}
      </button>
    </form>
  );
}
