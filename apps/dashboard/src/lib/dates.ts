/**
 * Date utilities for the dashboard.
 *
 * date columns from Supabase arrive as "YYYY-MM-DD" strings.
 * We display them as local dates in Africa/Cairo using Intl.
 * We NEVER pass a date-only string through `new Date()` directly —
 * that parses it as UTC midnight and can shift the displayed day.
 */

import type { Locale } from "@/i18n";

/** Parse a YYYY-MM-DD string safely without timezone shifts. */
export function parseDateOnly(isoDate: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

const INTL_LOCALES: Record<Locale, string> = { ar: "ar-EG", en: "en-GB" };

/** Format a date-only ISO string for display (no timezone conversion). */
export function formatDateOnly(isoDate: string | null | undefined, locale: Locale): string {
  if (!isoDate) return "—";
  const d = parseDateOnly(isoDate);
  if (!d) return isoDate;
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Format a timestamptz string in Africa/Cairo. */
export function formatTimestamp(
  iso: string | null | undefined,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions,
): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    timeZone: "Africa/Cairo",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...options,
  }).format(d);
}

/** Today's date string in Africa/Cairo (YYYY-MM-DD). */
export function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Nights between two YYYY-MM-DD strings, or null if invalid. */
export function nightsBetween(checkIn: string, checkOut: string): number | null {
  const a = parseDateOnly(checkIn);
  const b = parseDateOnly(checkOut);
  if (!a || !b) return null;
  const ms = b.getTime() - a.getTime();
  if (ms <= 0) return null;
  return Math.round(ms / 86_400_000);
}

/** Relative time (e.g. "2 hours ago") with Intl.RelativeTimeFormat. */
export function relativeTime(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const diff = (d.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(INTL_LOCALES[locale], { numeric: "auto" });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), "second");
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}
