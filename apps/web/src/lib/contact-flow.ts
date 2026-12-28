/**
 * Contact form flow: validate, submit through submit_contact_message RPC,
 * build a WhatsApp fallback message.
 *
 * Guest phone/email never appear in the WhatsApp message text.
 */

import { toLatinDigits } from "@/lib/forms";
import type { Locale } from "@/i18n/config";
import { getT } from "@/i18n";
import { getSupabaseClient } from "./supabase";
import { buildWhatsAppLink } from "./whatsapp";
import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";

export const CONTACT_CONSENT_VERSION = "v1";

export interface ContactFormValues {
  guestName: string;
  contactPhone: string;
  contactEmail: string;
  message: string;
  language: Locale;
  consent: boolean;
}

export type ContactField =
  "guestName" | "contact" | "contactPhone" | "contactEmail" | "message" | "consent";

export type ContactIssue =
  | "nameShort"
  | "nameLong"
  | "contactRequired"
  | "phoneInvalid"
  | "emailInvalid"
  | "messageRequired"
  | "messageTooLong"
  | "consentRequired";

export type ContactIssues = Partial<Record<ContactField, ContactIssue>>;

const PHONE_REGEX = /^[0-9+() -]{6,25}$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateContact(values: ContactFormValues): ContactIssues {
  const issues: ContactIssues = {};

  const name = values.guestName.trim();
  if (name.length < 2) issues.guestName = "nameShort";
  else if (name.length > 120) issues.guestName = "nameLong";

  const phone = toLatinDigits(values.contactPhone).trim();
  const email = values.contactEmail.trim();
  if (!phone && !email) {
    issues.contact = "contactRequired";
  } else {
    if (phone && !PHONE_REGEX.test(phone)) issues.contactPhone = "phoneInvalid";
    if (email && !EMAIL_REGEX.test(email)) issues.contactEmail = "emailInvalid";
  }

  const msg = values.message.trim();
  if (msg.length === 0) issues.message = "messageRequired";
  else if (msg.length > 1000) issues.message = "messageTooLong";

  if (!values.consent) issues.consent = "consentRequired";

  return issues;
}

export type ContactSubmitResult =
  | { ok: true; referenceCode: string }
  | { ok: false; reason: "unavailable" | "rate_limited" | "invalid_payload" | "network" };

export async function submitContactMessage(
  values: ContactFormValues,
  honeypotValue: string,
): Promise<ContactSubmitResult> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, reason: "unavailable" };
  try {
    const { data, error } = await client.rpc("submit_contact_message", {
      payload: {
        guest_name: values.guestName.trim(),
        contact_phone: toLatinDigits(values.contactPhone).trim() || null,
        contact_email: values.contactEmail.trim() || null,
        message: values.message.trim(),
        language: values.language,
        consent: "true",
        consent_version: CONTACT_CONSENT_VERSION,
        website: honeypotValue,
      },
    });
    if (error) {
      const msg = error.message ?? "";
      if (msg.includes("rate_limited")) return { ok: false, reason: "rate_limited" };
      if (msg.includes("invalid_payload")) return { ok: false, reason: "invalid_payload" };
      return { ok: false, reason: "network" };
    }
    if (typeof data === "string" && data.length > 0) return { ok: true, referenceCode: data };
    return { ok: false, reason: "invalid_payload" };
  } catch {
    return { ok: false, reason: "network" };
  }
}

/**
 * Builds the WhatsApp contact message text.
 * Guest phone/email are NEVER included.
 */
export function buildContactMessage(
  locale: Locale,
  guestName: string,
  referenceCode?: string,
): string {
  const t = getT(locale, "contact");
  const lines: string[] = [t("whatsapp.prefix")];
  if (referenceCode) lines.push(`${t("whatsapp.referenceCode")}: ${referenceCode}`);
  if (guestName.trim()) lines.push(`${t("whatsapp.name")}: ${guestName.trim()}`);
  return lines.join("\n");
}

export function contactWhatsAppUrl(
  locale: Locale,
  guestName: string,
  referenceCode?: string,
): string | undefined {
  const whatsapp = publicValue(hotel.contact.whatsapp);
  if (!whatsapp) return undefined;
  return buildWhatsAppLink(whatsapp, buildContactMessage(locale, guestName, referenceCode));
}
