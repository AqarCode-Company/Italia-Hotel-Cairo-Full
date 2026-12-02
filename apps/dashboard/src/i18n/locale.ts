import { ar } from "./locales/ar";
import { en } from "./locales/en";
import type { Dict } from "./types/index";

export type Locale = "ar" | "en";

export const DEFAULT_LOCALE: Locale = "ar";
export const LOCALE_COOKIE = "dashboard-locale";

export function getDict(locale: Locale): Dict {
  return locale === "en" ? en : ar;
}

/**
 * Simple {{key}} interpolation for runtime values in dictionary strings.
 * Example: interpolate("Page {{n}} of {{total}}", { n: 2, total: 5 })
 */
export function interpolate(
  template: string,
  vars: Record<string, string | number> = {},
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{{${key}}}`,
  );
}
