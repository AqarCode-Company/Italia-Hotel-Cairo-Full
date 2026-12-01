import { describe, expect, it } from "vitest";
import { bookingUrl, buildBookingMessage } from "@/lib/whatsapp";
import { hotel } from "@/data/hotel";

describe("WhatsApp booking inquiries", () => {
  it("uses English field labels and the supplied room name", () => {
    const message = buildBookingMessage("en", {
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      guests: 2,
      roomName: "Superior Room",
      notes: "Quiet room please",
      nights: 2,
    });

    expect(message).toContain("Hello Italia Hotel Cairo");
    expect(message).toContain("Room: Superior Room");
    expect(message).toContain("Check-in: 2026-12-10");
    expect(message).toContain("Check-out: 2026-12-12");
    expect(message).toContain("Guests: 2");
    expect(message).toContain("Nights: 2");
    expect(message).toContain("Notes: Quiet room please");
  });

  it("uses Arabic field labels when the visitor is in Arabic mode", () => {
    const message = buildBookingMessage("ar", {
      checkIn: "2026-12-10",
      roomName: "غرفة سوبيريور",
    });

    expect(message).toContain("أهلا فندق إيطاليا القاهرة");
    expect(message).toContain("الغرفة: غرفة سوبيريور");
    expect(message).toContain("الدخول: 2026-12-10");
    expect(message).not.toContain("Check-in");
  });

  it("matches the fixed English snapshot", () => {
    const message = buildBookingMessage("en", {
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      guests: 2,
      roomName: "Superior Room",
      notes: "Quiet room please",
      nights: 2,
    });
    expect(message).toBe(
      "Hello Italia Hotel Cairo, I would like to book a room.\nRoom: Superior Room\nCheck-in: 2026-12-10\nCheck-out: 2026-12-12\nGuests: 2\nNights: 2\nNotes: Quiet room please",
    );
  });

  it("encodes the localized message into the published WhatsApp link", () => {
    const url = bookingUrl("en", { guests: 1 });
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(url).toContain("wa.me/201112227679");
    expect(url).not.toContain("201030909222");
    expect(hotel.contact.phone.value).toBe("+201030909222");
    expect(url).toContain(encodeURIComponent("Hello Italia Hotel Cairo"));
  });
});
