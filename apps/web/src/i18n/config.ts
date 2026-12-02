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

/**
 * Resolves the locale to render on the very first client paint.
 * Reads the `?lang` query, then the visitor's saved choice, then falls back
 * to the default. Safe to call during module initialization on the client
 * (window is available); on the server it returns `defaultLocale` so the
 * rendered HTML matches the client's initial render.
 */
export function getInitialLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  const query = localeFromSearch(window.location.search);
  if (isLocale(query)) return query;
  const saved = window.localStorage.getItem("italia-locale");
  return isLocale(saved) ? saved : defaultLocale;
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
