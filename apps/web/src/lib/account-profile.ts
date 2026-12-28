import { toLatinDigits } from "@/lib/forms";
import { PHONE_REGEX } from "@/lib/inquiry";
import { getDirection, type Locale } from "@/i18n/config";

/**
 * Pure helpers for the guest account page: tab semantics, the avatar file
 * check, the export filename and profile normalization. No React and no
 * Supabase here so every rule is unit-testable in jsdom.
 */

export const ACCOUNT_TABS = ["bookings", "notifications", "personal", "security"] as const;

export type AccountTab = (typeof ACCOUNT_TABS)[number];

export function isAccountTab(value: unknown): value is AccountTab {
  return typeof value === "string" && (ACCOUNT_TABS as readonly string[]).includes(value);
}

/** `?tab=` validator: anything unknown falls back to the bookings tab. */
export function parseAccountTab(value: unknown): AccountTab {
  // Privacy used to be its own tab; old links still open the right place.
  if (value === "privacy") return "security";
  return isAccountTab(value) ? value : "bookings";
}

export type ReadingDirection = "ltr" | "rtl";

/**
 * Roving tab keyboard rule. The tabs are a row on phones and a column on wide
 * screens, so both pairs of arrows work. Left and right follow the reading
 * direction. Home and End jump to the ends, and any other key returns null.
 */
export function accountTabForKey(
  current: AccountTab,
  key: string,
  direction: ReadingDirection,
): AccountTab | null {
  if (key === "Home") return ACCOUNT_TABS[0]!;
  if (key === "End") return ACCOUNT_TABS[ACCOUNT_TABS.length - 1]!;
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return null;
  const forward = key === "ArrowDown" || key === (direction === "rtl" ? "ArrowLeft" : "ArrowRight");
  const index = ACCOUNT_TABS.indexOf(current);
  const next = (index + (forward ? 1 : -1) + ACCOUNT_TABS.length) % ACCOUNT_TABS.length;
  return ACCOUNT_TABS[next]!;
}

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export type AvatarExtension = "jpg" | "png" | "webp";

export type AvatarCheck =
  { ok: true; extension: AvatarExtension } | { ok: false; reason: "type" | "size" };

const AVATAR_EXTENSIONS: Record<string, AvatarExtension> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Refuses the wrong type or more than 2 MB before any upload starts. */
export function checkAvatarFile(file: { type: string; size: number }): AvatarCheck {
  const extension = AVATAR_EXTENSIONS[file.type];
  if (!extension) return { ok: false, reason: "type" };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, reason: "size" };
  return { ok: true, extension };
}

/** `italia-hotel-account-<yyyy-mm-dd>.html` in the visitor's local date. */
export function accountExportFilename(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `italia-hotel-account-${year}-${month}-${day}.html`;
}

/** Date-only display for timestamps (member since, request date). */
export function formatAccountTimestamp(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(getDirection(locale) === "rtl" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(date);
}

/** Display name falls back to the email local part when the profile is empty. */
export function displayNameFor(
  displayName: string,
  email: string | null,
  fallback = "Guest",
): string {
  const trimmed = displayName.trim();
  if (trimmed !== "") return trimmed;
  const local = (email ?? "").split("@")[0]?.trim() ?? "";
  return local !== "" ? local : fallback;
}

/** At most two initials, safe for Arabic and other non-Latin scripts. */
export function initialsFor(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? "")
    .join("")
    .toUpperCase();
}

export const PROFILE_LIMITS = {
  displayName: 80,
  phone: 30,
  country: 60,
} as const;

export interface ProfileInput {
  displayName: string;
  phone: string;
  country: string;
}

export interface NormalizedProfile {
  displayName: string;
  phone: string | null;
  country: string | null;
}

export type ProfileField = keyof ProfileInput;
export type ProfileErrors = Partial<Record<ProfileField, "tooLong" | "invalid">>;

/** Trims, length-checks, and turns empty optional fields into null. */
export function normalizeProfileInput(input: ProfileInput): {
  value: NormalizedProfile;
  errors: ProfileErrors;
} {
  const displayName = input.displayName.trim();
  const phone = toLatinDigits(input.phone).trim();
  const country = input.country.trim();
  const errors: ProfileErrors = {};
  if (displayName.length > PROFILE_LIMITS.displayName) errors.displayName = "tooLong";
  if (phone.length > PROFILE_LIMITS.phone) errors.phone = "tooLong";
  else if (phone !== "" && !new RegExp(PHONE_REGEX).test(phone)) errors.phone = "invalid";
  if (country.length > PROFILE_LIMITS.country) errors.country = "tooLong";
  return {
    value: {
      displayName,
      phone: phone === "" ? null : phone,
      country: country === "" ? null : country,
    },
    errors,
  };
}
