import { hotel } from "@/data/hotel";
import { publicValue, type Locale } from "@/data/types";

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
}

const prefixes: Record<Locale, string> = {
  en: "Hello Italia Hotel Cairo, I would like to book a room.",
  ar: "أهلا فندق إيطاليا القاهرة، حابب أحجز غرفة.",
};

const labels: Record<
  Locale,
  { room: string; checkIn: string; checkOut: string; guests: string; nights: string; notes: string }
> = {
  en: {
    room: "Room",
    checkIn: "Check-in",
    checkOut: "Check-out",
    guests: "Guests",
    nights: "Nights",
    notes: "Notes",
  },
  ar: {
    room: "الغرفة",
    checkIn: "الدخول",
    checkOut: "الخروج",
    guests: "عدد الضيوف",
    nights: "عدد الليالي",
    notes: "ملاحظات",
  },
};

/** Builds the WhatsApp text in the language the visitor is currently using. */
export function buildBookingMessage(locale: Locale, inquiry: BookingInquiry): string {
  const l = labels[locale];
  const lines = [prefixes[locale]];

  if (inquiry.roomName) lines.push(`${l.room}: ${inquiry.roomName}`);
  if (inquiry.checkIn) lines.push(`${l.checkIn}: ${inquiry.checkIn}`);
  if (inquiry.checkOut) lines.push(`${l.checkOut}: ${inquiry.checkOut}`);
  if (inquiry.guests) lines.push(`${l.guests}: ${inquiry.guests}`);
  if (inquiry.nights && inquiry.nights > 0) lines.push(`${l.nights}: ${inquiry.nights}`);
  if (inquiry.notes?.trim()) lines.push(`${l.notes}: ${inquiry.notes.trim()}`);

  return lines.join("\n");
}

/**
 * Returns undefined when the WhatsApp number cannot be published. The mobile
 * number is owner-provided, so it is gated like every other contact fact.
 */
export function bookingUrl(locale: Locale, inquiry: BookingInquiry): string | undefined {
  const whatsapp = publicValue(hotel.contact.whatsapp);
  return whatsapp ? buildWhatsAppLink(whatsapp, buildBookingMessage(locale, inquiry)) : undefined;
}
