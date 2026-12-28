import type { Locale } from "@/i18n/config";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toLatinDigits } from "./forms";
import { getSupabaseClient } from "./supabase";

/**
 * Client-side mirror of the `public.submit_inquiry(payload jsonb)` contract
 * defined in supabase/migrations/20261202000300_submit_inquiry.sql. The SQL
 * is the source of truth: same fields, same regexes, same bounds. The guest
 * bound (1..20) and the 365-night bound are technical sanity limits, not
 * hotel rules. Payload keys are snake_case because the RPC reads them
 * directly from jsonb.
 */

export const PHONE_REGEX = "^[0-9+() -]{6,25}$";
export const EMAIL_REGEX = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$";
const DATE_REGEX = "^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$";
export const CONSENT_VERSION = "v1";
const MAX_STAY_NIGHTS = 365;

export type NationalityGroup = "egyptian" | "foreign";

export interface InquiryFormValues {
  guestName: string;
  contactPhone: string;
  contactEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  language: Locale;
  roomId: string | null;
  /** Set when the guest chose a room type and no exact room. */
  roomLabel?: string | undefined;
  nationalityGroup: NationalityGroup | null;
  arrivalTime: string;
  notes: string;
  consent: boolean;
}

export interface InquiryPayload {
  guest_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  check_in: string;
  check_out: string;
  guests: string;
  language: Locale;
  room_id: string | null;
  room_label: string | null;
  nationality_group: NationalityGroup | null;
  arrival_time: string | null;
  notes: string;
  consent: "true";
  consent_version: string;
  website: string;
}

export type InquiryField =
  | "guestName"
  | "contactPhone"
  | "contactEmail"
  | "checkIn"
  | "checkOut"
  | "guests"
  | "nationalityGroup"
  | "arrivalTime"
  | "notes"
  | "consent";

export type InquiryIssue =
  | "nameShort"
  | "nameLong"
  | "missingPhone"
  | "missingEmail"
  | "phoneInvalid"
  | "emailInvalid"
  | "dateRequired"
  | "datePast"
  | "dateOrder"
  | "stayTooLong"
  | "guestsRange"
  | "nationalityInvalid"
  | "arrivalTooLong"
  | "notesTooLong"
  | "consentRequired";

export type InquiryIssues = Partial<Record<InquiryField, InquiryIssue>>;

export function validateInquiry(values: InquiryFormValues): InquiryIssues {
  const issues: InquiryIssues = {};
  const name = values.guestName.trim();
  if (name.length < 2) issues.guestName = "nameShort";
  else if (name.length > 120) issues.guestName = "nameLong";

  const phone = toLatinDigits(values.contactPhone).trim();
  const email = values.contactEmail.trim();
  // The public form requires both contact channels so the hotel can always
  // reply by phone and by email. The staff dashboard form stays permissive.
  if (phone === "") {
    issues.contactPhone = "missingPhone";
  } else if (!new RegExp(PHONE_REGEX).test(phone)) {
    issues.contactPhone = "phoneInvalid";
  }
  if (email === "") {
    issues.contactEmail = "missingEmail";
  } else if (!new RegExp(EMAIL_REGEX).test(email)) {
    issues.contactEmail = "emailInvalid";
  }

  const today = new Date();
  const cairoToday = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(today);
  const checkIn = new RegExp(DATE_REGEX).test(values.checkIn)
    ? new Date(`${values.checkIn}T00:00:00Z`)
    : undefined;
  const checkOut = new RegExp(DATE_REGEX).test(values.checkOut)
    ? new Date(`${values.checkOut}T00:00:00Z`)
    : undefined;

  if (!checkIn || Number.isNaN(checkIn.getTime())) {
    issues.checkIn = "dateRequired";
  } else if (values.checkIn < cairoToday) {
    issues.checkIn = "datePast";
  }
  if (!checkOut || Number.isNaN(checkOut.getTime())) {
    issues.checkOut = "dateRequired";
  } else if (checkIn && checkOut.getTime() <= checkIn.getTime()) {
    issues.checkOut = "dateOrder";
  } else if (checkIn && (checkOut.getTime() - checkIn.getTime()) / 86_400_000 > MAX_STAY_NIGHTS) {
    issues.checkOut = "stayTooLong";
  }

  if (!Number.isInteger(values.guests) || values.guests < 1 || values.guests > 20) {
    issues.guests = "guestsRange";
  }
  if (
    values.nationalityGroup !== null &&
    values.nationalityGroup !== "egyptian" &&
    values.nationalityGroup !== "foreign"
  ) {
    issues.nationalityGroup = "nationalityInvalid";
  }
  if (values.arrivalTime.trim().length > 40) issues.arrivalTime = "arrivalTooLong";
  if (values.notes.length > 1000) issues.notes = "notesTooLong";
  if (!values.consent) issues.consent = "consentRequired";

  return issues;
}

export function buildInquiryPayload(
  values: InquiryFormValues,
  honeypotValue: string,
): InquiryPayload {
  const phone = toLatinDigits(values.contactPhone).trim();
  const email = values.contactEmail.trim();
  const arrivalTime = values.arrivalTime.trim();
  return {
    guest_name: values.guestName.trim(),
    contact_phone: phone === "" ? null : phone,
    contact_email: email === "" ? null : email,
    check_in: values.checkIn,
    check_out: values.checkOut,
    guests: String(values.guests),
    language: values.language,
    room_id: values.roomId,
    room_label: values.roomLabel ?? null,
    nationality_group: values.nationalityGroup,
    arrival_time: arrivalTime === "" ? null : arrivalTime,
    notes: values.notes,
    consent: "true",
    consent_version: CONSENT_VERSION,
    website: honeypotValue,
  };
}

export type InquirySubmitFailure = "unavailable" | "rate_limited" | "invalid_payload" | "network";

export type InquirySubmitResult =
  { ok: true; referenceCode: string } | { ok: false; reason: InquirySubmitFailure };

export async function submitInquiry(
  payload: InquiryPayload,
  client: SupabaseClient | null = getSupabaseClient(),
): Promise<InquirySubmitResult> {
  if (!client) return { ok: false, reason: "unavailable" };
  try {
    const { data, error } = await client.rpc("submit_inquiry", { payload });
    if (error) {
      const message = error.message ?? "";
      if (message.includes("rate_limited")) return { ok: false, reason: "rate_limited" };
      if (message.includes("invalid_payload")) return { ok: false, reason: "invalid_payload" };
      return { ok: false, reason: "network" };
    }
    if (typeof data === "string" && data.length > 0) {
      return { ok: true, referenceCode: data };
    }
    return { ok: false, reason: "invalid_payload" };
  } catch {
    return { ok: false, reason: "network" };
  }
}
