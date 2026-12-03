/**
 * Public API for the dashboard i18n system.
 *
 * Import from "@/i18n" everywhere — never import locale or type files directly.
 * Adding a new language: create locales/<lang>/index.ts, add to getDict().
 * Adding new keys: add to types/<slice>.ts, implement in locales/ar/<slice>.ts
 *   and locales/en/<slice>.ts, merge in locales/<lang>/index.ts.
 */

export type { Dict } from "./types";
export type { Locale } from "./locale";
export { DEFAULT_LOCALE, LOCALE_COOKIE, getDict, interpolate } from "./locale";
