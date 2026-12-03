"use client";

import { getDict } from "@/i18n";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const ar = getDict("ar").errorState;
  const en = getDict("en").errorState;

  return (
    <html lang="ar" dir="rtl">
      <body className="flex min-h-dvh items-center justify-center bg-background p-6 text-foreground">
        <div className="max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center shadow-soft">
          <h1 className="text-lg font-semibold text-destructive">{ar.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{ar.body}</p>
          <p className="mt-3 text-sm font-medium text-destructive" dir="ltr">
            {en.title}
          </p>
          <p className="mt-1 text-xs text-muted-foreground" dir="ltr">
            {en.body}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-5 h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90"
          >
            {ar.retry} / {en.retry}
          </button>
        </div>
      </body>
    </html>
  );
}
