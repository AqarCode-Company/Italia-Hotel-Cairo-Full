import { arEG, enUS } from "date-fns/locale";

export type Locale = "en" | "ar";

export const locales = ["ar", "en"] as const;
export const defaultLocale: Locale = "ar";
export const fallbackLocale: Locale = "ar";

export const namespaces = [
  "common",
  "nav",
  "meta",
  "theme",
  "footer",
  "hero",
  "home",
  "rooms",
  "room",
  "amenities",
  "gallery",
  "location",
  "reviews",
  "faq",
  "booking",
  "contact",
  "notfound",
  "a11y",
  "hotel",
  "policies",
  "legal",
] as const;
export type Namespace = (typeof namespaces)[number];

export const defaultNS: Namespace = "common";

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

export function localeFromSearch(search: string | URLSearchParams | null | undefined): Locale {
  const params =
    search instanceof URLSearchParams
      ? search
      : new URLSearchParams(search?.replace(/^\?/, "") ?? "");
  const lang = params.get("lang");
  return isLocale(lang) ? lang : defaultLocale;
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function getDateLocale(locale: Locale) {
  return locale === "ar" ? arEG : enUS;
}

export function getWeekStartsOn(locale: Locale): 0 | 6 {
  return locale === "ar" ? 6 : 0;
}

export function toggleLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}

export function getCurrencyForLocale(locale: Locale): "egp" | "usd" {
  return locale === "ar" ? "egp" : "usd";
}

export function formatCurrencyForLocale(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: locale === "ar" ? "EGP" : "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const dynamicKeyPrefixes = [
  "nav:",
  "nav:items.",
  "rooms:beds.",
  "rooms:rates.",
  "room:items.",
  "amenities:groups.",
  "amenities:items.",
  "gallery:categories.",
  "gallery:items.",
  "location:nearbyItems.",
  "reviews:items.",
  "faq:items.",
  "policies:pages.",
  "policies:related.",
  "legal:pages.",
  "meta:pages.",
  "home:story.",
  "home:facts.",
] as const;
