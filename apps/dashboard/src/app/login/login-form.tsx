"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n";

export function LoginForm({ dict }: { dict: Dict }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = event.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      /* Generic error — do not reveal whether the email exists or not. */
      setError(dict.login.error);
      setPending(false);
      return;
    }

    router.refresh();
    router.push("/overview");
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 shadow-soft"
    >
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            {dict.login.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder={dict.login.emailPlaceholder}
            dir="ltr"
            className={cn(
              "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground",
              "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            {dict.login.password}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            dir="ltr"
            className={cn(
              "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground",
              "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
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
          {pending ? dict.login.submitting : dict.login.submit}
        </button>
      </div>
    </form>
  );
}
