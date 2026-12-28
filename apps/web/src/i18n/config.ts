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
  "auth",
  "account",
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

export const LOCALE_STORAGE_KEY = "italia-locale";
export const LOCALE_COOKIE_NAME = "italia-locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Returns the `?lang` locale only when the visitor asked for one explicitly. */
export function explicitLocaleFromSearch(
  search: string | URLSearchParams | null | undefined,
): Locale | null {
  const params =
    search instanceof URLSearchParams
      ? search
      : new URLSearchParams(search?.replace(/^\?/, "") ?? "");
  const lang = params.get("lang");
  return isLocale(lang) ? lang : null;
}

export function localeFromSearch(search: string | URLSearchParams | null | undefined): Locale {
  return explicitLocaleFromSearch(search) ?? defaultLocale;
}

/** Parses the saved locale from a raw `Cookie` request header. */
export function parseLocaleCookie(cookieHeader: string | null | undefined): Locale | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== LOCALE_COOKIE_NAME) continue;
    let value: string;
    try {
      value = decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      continue;
    }
    if (isLocale(value)) return value;
  }
  return null;
}

export function readLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  return parseLocaleCookie(document.cookie);
}

export function writeLocaleCookie(locale: Locale): void {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/**
 * Resolves the locale to render on the very first client paint.
 * Reads the `?lang` query, then the persisted choice (cookie first so the
 * server and client agree), then falls back to the default.
 */
export function getInitialLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  const query = explicitLocaleFromSearch(window.location.search);
  if (query) return query;
  const cookie = readLocaleCookie();
  if (cookie) return cookie;
  const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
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
  "rooms:rates.",
  "rooms:units.",
  "room:items.",
  "room:capacity.",
  "room:beds.",
  "room:extras.",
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
  "account:tabs.",
  "account:status.",
  "account:statusNote.",
  "account:security.methods.",
  "account:notifications.kinds.",
] as const;
