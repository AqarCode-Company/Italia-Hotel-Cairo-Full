import { ar } from "./ar";
import { en } from "./en";

export type Locale = "ar" | "en";
export type { Dict } from "./ar";

export const DEFAULT_LOCALE: Locale = "ar";
export const LOCALE_COOKIE = "dashboard-locale";

export function getDict(locale: Locale) {
  return locale === "en" ? en : ar;
}

/**
 * Simple interpolation: replaces {{key}} placeholders.
 * Example: t("greeting", { name: "Ahmed" }) on "أهلاً، {{name}}!"
 */
export function interpolate(
  template: string,
  vars: Record<string, string | number> = {},
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{{${key}}}`,
  );
}
