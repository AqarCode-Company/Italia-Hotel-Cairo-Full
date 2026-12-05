import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getAuthServerClient } from "./auth/server-client";
/**
 * Guest bookings live in public.inquiries and are owned through user_id.
 * Every helper here runs on the visitor's own session: RLS (inquiries_select_own)
 * is the boundary, never a service key and never a client-supplied user id.
 */

export const BOOKING_STATUSES = ["new", "contacted", "confirmed", "cancelled", "no_show"] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export function isBookingStatus(value: unknown): value is BookingStatus {
  return typeof value === "string" && (BOOKING_STATUSES as readonly string[]).includes(value);
}

export interface BookingSummary {
  reference_code: string;
  room_label: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
  status: BookingStatus;
  created_at: string;
}

/** Exactly the columns the bookings list renders; nothing else is selected. */
export const BOOKING_LIST_COLUMNS =
  "reference_code, room_label, check_in, check_out, guests, status, created_at" as const;

/** One query key per guest so a different account never reuses the cache. */
export function myBookingsQueryKey(userId: string) {
  return ["my-bookings", userId] as const;
}

export async function listMyBookings(client: SupabaseClient): Promise<BookingSummary[]> {
  const { data, error } = await client
    .from("inquiries")
    .select(BOOKING_LIST_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    reference_code: String(row.reference_code),
    room_label: row.room_label ?? null,
    check_in: row.check_in ?? null,
    check_out: row.check_out ?? null,
    guests: row.guests ?? null,
    status: isBookingStatus(row.status) ? row.status : "new",
    created_at: String(row.created_at),
  }));
}

export async function claimMyInquiries(client: SupabaseClient): Promise<number> {
  const { data, error } = await client.rpc("claim_inquiries");
  if (error) throw error;
  return typeof data === "number" ? data : 0;
}

/** Normalized email the claim may use, or null when it is not eligible. */
export function claimableEmail(
  accountEmail: string | null | undefined,
  emailConfirmed: boolean,
): string | null {
  if (!emailConfirmed) return null;
  const email = (accountEmail ?? "").trim().toLowerCase();
  return email === "" ? null : email;
}

/** Mirrors the SQL claim comparison: trimmed and case-insensitive. */
export function emailsMatchForClaim(
  contactEmail: string | null | undefined,
  accountEmail: string | null | undefined,
): boolean {
  const left = (contactEmail ?? "").trim().toLowerCase();
  const right = (accountEmail ?? "").trim().toLowerCase();
  return left !== "" && left === right;
}

export interface BookingDetail {
  reference_code: string;
  status: BookingStatus;
  room_label: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
  guest_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  language: string | null;
  nationality_group: string | null;
  arrival_time: string | null;
  notes: string | null;
  quoted_amount: number | null;
  quoted_currency: string | null;
  created_at: string;
}

export const BOOKING_DETAIL_COLUMNS =
  "reference_code, status, room_label, check_in, check_out, guests, guest_name, contact_phone, contact_email, language, nationality_group, arrival_time, notes, quoted_amount, quoted_currency, created_at" as const;

/**
 * Filters by reference under the owner's session. A reference that belongs to
 * another guest and a reference that does not exist both return null, so the
 * page cannot reveal which references exist.
 */
export async function getMyBookingByReference(
  client: SupabaseClient,
  referenceCode: string,
): Promise<BookingDetail | null> {
  const { data, error } = await client
    .from("inquiries")
    .select(BOOKING_DETAIL_COLUMNS)
    .eq("reference_code", referenceCode)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    status: isBookingStatus(data.status) ? data.status : "new",
    guests: data.guests ?? null,
  } as BookingDetail;
}

export interface BookingDetailData {
  booking: BookingDetail | null;
  failed: boolean;
}

function referenceInput(input: unknown): { reference: string } {
  const record = (input ?? {}) as Record<string, unknown>;
  return { reference: typeof record["reference"] === "string" ? record["reference"] : "" };
}

export const loadBookingDetail = createServerFn({ method: "GET" })
  .validator(referenceInput)
  .handler(async ({ data }): Promise<BookingDetailData> => {
    const client = getAuthServerClient();
    if (!client) return { booking: null, failed: true };
    try {
      const booking = await getMyBookingByReference(client, data.reference);
      return { booking, failed: false };
    } catch {
      return { booking: null, failed: true };
    }
  });
