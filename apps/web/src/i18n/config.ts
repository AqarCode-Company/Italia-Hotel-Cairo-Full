export type Locale = "en" | "ar";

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

export function getIntlLocale(locale: Locale): "ar-EG" | "en-US" {
  return locale === "ar" ? "ar-EG" : "en-US";
}

export function getFontPreloadsForLocale(locale: Locale): string[] {
  return locale === "ar"
    ? ["/fonts/amiri-700-arabic.woff2", "/fonts/tajawal-400-arabic.woff2"]
    : ["/fonts/cormorant-garamond-600-latin.woff2", "/fonts/montserrat-400-latin.woff2"];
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
