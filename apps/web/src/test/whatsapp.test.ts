import { describe, expect, it } from "vitest";
import { bookingUrl, buildBookingMessage } from "@/lib/whatsapp";
import { hotel } from "@/data/hotel";

describe("WhatsApp booking inquiries", () => {
  it("uses English field labels, readable dates and the supplied room name", () => {
    const message = buildBookingMessage("en", {
      referenceCode: "IHC-261210-ABCD",
      guestName: "Test Guest",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      guests: 2,
      roomName: "Superior Room",
      notes: "Quiet room please",
      nights: 2,
      nationalityGroup: "foreign",
      arrivalTime: "after 9 pm",
    });

    expect(message).toContain("Hello Italia Hotel Cairo");
    expect(message).toContain("Reference: IHC-261210-ABCD");
    expect(message).toContain("Name: Test Guest");
    expect(message).toContain("Room: Superior Room");
    expect(message).toContain("Check-in: 10 Dec 2026");
    expect(message).toContain("Check-out: 12 Dec 2026");
    expect(message).toContain("Guests: 2");
    expect(message).toContain("Nights: 2");
    expect(message).toContain("Guest category: Foreign guest");
    expect(message).toContain("Arrival time: after 9 pm");
    expect(message).toContain("Notes: Quiet room please");
  });

  it("uses Arabic field labels when the visitor is in Arabic mode", () => {
    const message = buildBookingMessage("ar", {
      checkIn: "2026-12-10",
      roomName: "غرفة سوبيريور",
    });

    expect(message).toContain("أهلا فندق إيطاليا القاهرة");
    expect(message).toContain("الغرفة: غرفة سوبيريور");
    expect(message).toContain("الدخول: ١٠ ديسمبر ٢٠٢٦");
    expect(message).not.toContain("Check-in");
  });

  it("matches the fixed English snapshot (updated for reference, name, readable dates, category and arrival)", () => {
    const message = buildBookingMessage("en", {
      referenceCode: "IHC-261210-ABCD",
      guestName: "Test Guest",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      guests: 2,
      roomName: "Superior Room",
      notes: "Quiet room please",
      nights: 2,
      nationalityGroup: "foreign",
      arrivalTime: "after 9 pm",
    });
    expect(message).toBe(
      [
        "Hello Italia Hotel Cairo, I would like to book a room.",
        "Reference: IHC-261210-ABCD",
        "Name: Test Guest",
        "Room: Superior Room",
        "Check-in: 10 Dec 2026",
        "Check-out: 12 Dec 2026",
        "Guests: 2",
        "Nights: 2",
        "Guest category: Foreign guest",
        "Arrival time: after 9 pm",
        "Notes: Quiet room please",
      ].join("\n"),
    );
  });

  it("never includes contact details in the message text", () => {
    const message = buildBookingMessage("en", {
      checkIn: "2026-12-10",
      guests: 2,
      notes: "Call me",
    });
    expect(message).not.toContain("phone");
    expect(message).not.toContain("email");
    expect(message).not.toContain("@");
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
