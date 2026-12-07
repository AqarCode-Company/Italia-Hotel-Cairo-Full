import type { Locale } from "@/i18n/config";
import { getDirection } from "@/i18n/config";

/**
 * Pure notification helpers: row shape, i18n text, targets, merge and time.
 * No React and no Supabase here, so every rule is unit-testable in jsdom.
 */

export const NOTIFICATION_KINDS = ["booking_created", "booking_linked", "booking_status"] as const;

export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

export function isNotificationKind(value: unknown): value is NotificationKind {
  return typeof value === "string" && (NOTIFICATION_KINDS as readonly string[]).includes(value);
}

export interface NotificationRow {
  id: string;
  kind: string;
  /** Only JSON primitives the app renders; never display text. */
  data: NotificationData;
  read_at: string | null;
  created_at: string;
}

export type NotificationData = { [key: string]: string | number | boolean | null };

export const NOTIFICATION_LIST_LIMIT = 50;

/** Exactly the columns the bell and the tab render. */
export const NOTIFICATION_COLUMNS = "id, kind, data, read_at, created_at" as const;

function notificationData(value: unknown): NotificationData {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: NotificationData = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (
      typeof raw === "string" ||
      typeof raw === "number" ||
      typeof raw === "boolean" ||
      raw === null
    ) {
      result[key] = raw;
    }
  }
  return result;
}

/**
 * Accepts a raw row from the database or a Realtime payload and normalizes it.
 * Unknown shapes are dropped instead of rendering a broken row.
 */
export function toNotificationRow(value: unknown): NotificationRow | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record["id"] !== "string" || typeof record["created_at"] !== "string") return null;
  return {
    id: record["id"],
    kind: typeof record["kind"] === "string" ? record["kind"] : "",
    data: notificationData(record["data"]),
    read_at: typeof record["read_at"] === "string" ? record["read_at"] : null,
    created_at: record["created_at"],
  };
}

export function unreadCount(items: readonly NotificationRow[]): number {
  return items.filter((item) => item.read_at === null).length;
}

/** Dedupes by id, newest first, capped at 50. */
export function mergeNotification(
  items: readonly NotificationRow[],
  incoming: NotificationRow,
): NotificationRow[] {
  const byId = new Map<string, NotificationRow>();
  for (const item of [incoming, ...items]) {
    const existing = byId.get(item.id);
    // A later row (update payload) wins over the older copy.
    if (!existing) byId.set(item.id, item);
  }
  return [...byId.values()]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0))
    .slice(0, NOTIFICATION_LIST_LIMIT);
}

export type NotificationTarget =
  | { to: "/account/bookings/$reference"; params: { reference: string } }
  | { to: "/account"; search: { tab: "bookings" } };

function referenceFrom(data: NotificationData): string | null {
  const reference = data["reference_code"];
  return typeof reference === "string" && reference.trim() !== "" ? reference.trim() : null;
}

/**
 * Booking kinds that carry a reference open the detail route; everything
 * else (and a row without a reference) opens the bookings tab.
 */
export function notificationTarget(kind: string, data: NotificationData): NotificationTarget {
  const reference = referenceFrom(data);
  if (reference && kind.startsWith("booking_")) {
    return { to: "/account/bookings/$reference", params: { reference } };
  }
  return { to: "/account", search: { tab: "bookings" } };
}

export type Translate = (key: string, options: Record<string, unknown>) => string;

/**
 * Renders the kind copy from i18n with the data's interpolation. An unknown
 * kind from a future migration gets a neutral line, never a raw key.
 */
export function notificationText(kind: string, data: NotificationData, t: Translate): string {
  if (!isNotificationKind(kind)) return t("account:notifications.kinds.unknown", {});
  const reference = referenceFrom(data) ?? "";
  const rawStatus = typeof data["status"] === "string" ? data["status"] : "";
  const status = rawStatus !== "" ? t(`status.${rawStatus}`, {}) : "";
  return t(`notifications.kinds.${kind}`, { reference, status });
}

/** Short date + time for a row, following the account timestamp pattern. */
export function formatNotificationTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(getDirection(locale) === "rtl" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Cairo",
  }).format(date);
}

/** "9+" above nine, otherwise the count itself (or "" when zero). */
export function badgeCount(unread: number): string {
  if (unread <= 0) return "";
  return unread > 9 ? "9+" : String(unread);
}
