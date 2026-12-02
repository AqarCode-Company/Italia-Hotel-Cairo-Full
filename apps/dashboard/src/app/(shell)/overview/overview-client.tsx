"use client";

import { useLocale } from "@/components/locale-provider";
import { interpolate } from "@/i18n";

export function OverviewClient({ fullName }: { fullName: string }) {
  const { dict } = useLocale();

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-foreground">
        {interpolate(dict.overview.greeting, { name: fullName || "…" })}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{dict.overview.subtitle}</p>
      <div className="mt-6 rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-soft">
        {dict.overview.placeholder}
      </div>
    </div>
  );
}
