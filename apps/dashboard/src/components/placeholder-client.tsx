"use client";

import { useLocale } from "./locale-provider";
import { interpolate } from "@/i18n";
import type { Dict } from "@/i18n";

type NavKey = keyof Dict["nav"];

export function PlaceholderClient({ pageKey }: { pageKey: NavKey }) {
  const { dict } = useLocale();
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-foreground">
        {interpolate(dict.placeholder.title, { page: dict.nav[pageKey] })}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{dict.placeholder.body}</p>
    </div>
  );
}
