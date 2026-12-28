import type { Locale } from "@/i18n/config";
import { getDirection } from "@/i18n/config";
import { rates } from "@/data/rates";
import { roomUnits } from "@/data/room-categories";
import { publicValue } from "@/data/types";
import { getPublishedRooms } from "./published";

const MS_PER_DAY = 86_400_000;

export function hotelToday(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return new Date(Number(byType["year"]), Number(byType["month"]) - 1, Number(byType["day"]));
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDaysLocal(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function parseIsoDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function nightsBetween(checkIn: Date, checkOut: Date): number {
  const utcA = Date.UTC(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
  const utcB = Date.UTC(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate());
  return Math.round((utcB - utcA) / MS_PER_DAY);
}

export function minCheckOut(checkIn: Date | undefined, today: Date): Date {
  return checkIn ? addDaysLocal(checkIn, 1) : addDaysLocal(today, 1);
}

/**
 * Human-readable date for guest-facing text (WhatsApp message, confirmation
 * card). Date-only ISO strings are anchored to UTC so no timezone shifts the
 * day: "2026-12-05" is always "5 Dec 2026" (or the Arabic equivalent),
 * never the 4th or 6th. Dates sent to the database stay ISO `YYYY-MM-DD`.
 */
export function formatDateForMessage(isoDate: string, locale: Locale): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  const intlLocale = getDirection(locale) === "rtl" ? "ar-EG" : "en-GB";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function maxGuestsFor(roomOrRateId: string): number {
  if (roomOrRateId === "any") return Math.max(...rates.map((r) => r.guests));
  const unit = roomUnits.find((item) => item.id === roomOrRateId);
  const directRate = rates.find((plan) => plan.id === (unit?.categoryId ?? roomOrRateId));
  if (directRate) return directRate.guests;
  const room = getPublishedRooms().find((item) => item.id === roomOrRateId);
  const roomRate = room?.ratePlanId ? rates.find((plan) => plan.id === room.ratePlanId) : undefined;
  return roomRate?.guests ?? (room ? publicValue(room.sleeps) : undefined) ?? 3;
}
