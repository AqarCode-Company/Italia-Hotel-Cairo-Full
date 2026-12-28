import { hotel } from "@/data/hotel";
import { getT } from "@/i18n";
import { publicValue } from "@/data/types";
import type { Locale } from "@/i18n/config";
import { formatDateForMessage } from "./booking-dates";

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalizedPhone = phone.replace(/\D/g, "");
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export interface BookingInquiry {
  checkIn?: string;
  checkOut?: string;
  guests?: number | string;
  roomName?: string | undefined;
  notes?: string | undefined;
  nights?: number | undefined;
  guestName?: string | undefined;
  nationalityGroup?: "egyptian" | "foreign" | undefined;
  arrivalTime?: string | undefined;
  referenceCode?: string | undefined;
}

/** Builds the WhatsApp text in the language the visitor is currently using. */
export function buildBookingMessage(locale: Locale, inquiry: BookingInquiry): string {
  const t = getT(locale, "booking");
  const lines = [t("whatsapp.prefix")];

  if (inquiry.referenceCode) lines.push(`${t("whatsapp.referenceCode")}: ${inquiry.referenceCode}`);
  if (inquiry.guestName?.trim()) lines.push(`${t("whatsapp.name")}: ${inquiry.guestName.trim()}`);
  if (inquiry.roomName) lines.push(`${t("whatsapp.room")}: ${inquiry.roomName}`);
  if (inquiry.checkIn)
    lines.push(`${t("whatsapp.checkIn")}: ${formatDateForMessage(inquiry.checkIn, locale)}`);
  if (inquiry.checkOut)
    lines.push(`${t("whatsapp.checkOut")}: ${formatDateForMessage(inquiry.checkOut, locale)}`);
  if (inquiry.guests) lines.push(`${t("whatsapp.guests")}: ${inquiry.guests}`);
  if (inquiry.nights && inquiry.nights > 0)
    lines.push(`${t("whatsapp.nights")}: ${inquiry.nights}`);
  if (inquiry.nationalityGroup) {
    const nationalityLabel =
      inquiry.nationalityGroup === "egyptian"
        ? t("whatsapp.nationalityValues.egyptian")
        : t("whatsapp.nationalityValues.foreign");
    lines.push(`${t("whatsapp.nationality")}: ${nationalityLabel}`);
  }
  if (inquiry.arrivalTime?.trim())
    lines.push(`${t("whatsapp.arrival")}: ${inquiry.arrivalTime.trim()}`);
  if (inquiry.notes?.trim()) lines.push(`${t("whatsapp.notes")}: ${inquiry.notes.trim()}`);

  return lines.join("\n");
}

/** A chat with the hotel that already names the booking it is about. */
export function bookingHelpUrl(locale: Locale, reference: string): string | undefined {
  const whatsapp = publicValue<string>(hotel.contact.whatsapp);
  const tAccount = getT(locale, "account");
  return whatsapp
    ? buildWhatsAppLink(whatsapp, tAccount("bookings.whatsappMessage", { reference }))
    : undefined;
}

/**
 * Returns undefined when the WhatsApp number cannot be published. The mobile
 * number is owner-provided, so it is gated like every other contact fact.
 */
export function bookingUrl(locale: Locale, inquiry: BookingInquiry): string | undefined {
  const whatsapp = publicValue<string>(hotel.contact.whatsapp);
  return whatsapp ? buildWhatsAppLink(whatsapp, buildBookingMessage(locale, inquiry)) : undefined;
}
