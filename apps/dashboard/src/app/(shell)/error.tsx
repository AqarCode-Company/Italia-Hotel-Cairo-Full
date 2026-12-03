"use client";

import { useLocale } from "@/components/locale-provider";

export default function ShellError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useLocale();

  return (
    <div className="flex min-h-[50dvh] items-center justify-center p-6">
      <div className="max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center shadow-soft">
        <h2 className="text-lg font-semibold text-destructive">{dict.errorState.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{dict.errorState.body}</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 h-10 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.errorState.retry}
        </button>
      </div>
    </div>
  );
}
