import type { Locale } from "@/i18n/config";
import { getAuthBrowserClient } from "./auth/browser-client";
import {
  buildInquiryPayload,
  submitInquiry,
  validateInquiry,
  type InquiryFormValues,
  type InquiryIssues,
} from "./inquiry";
import { bookingUrl, type BookingInquiry } from "./whatsapp";

/**
 * The single flow every booking entry point uses: validate, submit the
 * inquiry through the `submit_inquiry` RPC, then build the WhatsApp URL
 * with the reference code when one was issued. Any Supabase failure
 * (missing env, timeout, rate limit, network) degrades to the WhatsApp-only
 * link so the visitor is never blocked.
 */

export interface BookingFlowInput extends InquiryFormValues {
  roomName: string | undefined;
  nights: number | undefined;
}

export interface BookingFlowResult {
  issues: InquiryIssues;
  whatsappUrl: string | undefined;
  referenceCode: string | undefined;
  rateLimited: boolean;
}

export async function runBookingFlow(
  locale: Locale,
  input: BookingFlowInput,
  honeypotValue: string,
): Promise<BookingFlowResult> {
  const issues = validateInquiry(input);
  if (Object.keys(issues).length > 0) {
    // Invalid input is never submitted; there is no WhatsApp fallback for it.
    return { issues, whatsappUrl: undefined, referenceCode: undefined, rateLimited: false };
  }

  const payload = buildInquiryPayload(input, honeypotValue);
  // Use the signed-in client when auth is configured so the inquiry is linked
  // to the guest's account. A stale or expired session must never block a
  // booking, so a failed attempt retries once on the anonymous inquiry client.
  const authClient = getAuthBrowserClient();
  let result = authClient
    ? await submitInquiry(payload, authClient)
    : await submitInquiry(payload);
  if (authClient && !result.ok) {
    result = await submitInquiry(payload);
  }
  const referenceCode = result.ok ? result.referenceCode : undefined;

  const inquiry: BookingInquiry = {
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    guests: input.guests,
    roomName: input.roomName,
    notes: input.notes,
    nights: input.nights,
    guestName: input.guestName,
    nationalityGroup: input.nationalityGroup ?? undefined,
    arrivalTime: input.arrivalTime.trim() === "" ? undefined : input.arrivalTime,
    referenceCode,
  };
  const whatsappUrl = bookingUrl(locale, inquiry);

  return {
    issues: {},
    whatsappUrl,
    referenceCode,
    rateLimited: !result.ok && result.reason === "rate_limited",
  };
}
