import { describe, expect, it } from "vitest";

import { accountExportHtml } from "@/lib/account-export";
import type { BookingStatus, BookingSummary } from "@/lib/bookings";
import {
  daysFrom,
  formatDaysAhead,
  groupBookings,
  hotelTodayIso,
  stayNights,
  stayState,
} from "@/lib/stays";

const TODAY = "2027-01-10";

function booking(
  reference: string,
  checkIn: string | null,
  checkOut: string | null,
  status: BookingStatus = "confirmed",
): BookingSummary {
  return {
    reference_code: reference,
    room_id: "double-1",
    room_label: "Double 1",
    check_in: checkIn,
    check_out: checkOut,
    guests: 2,
    status,
    created_at: "2027-01-01T00:00:00Z",
  };
}

const references = (items: BookingSummary[]) => items.map((item) => item.reference_code);

describe("groupBookings", () => {
  it("puts the running or nearest stay first and closed ones in the past", () => {
    const groups = groupBookings(
      [
        booking("far", "2027-03-01", "2027-03-03"),
        booking("old", "2026-12-01", "2026-12-03"),
        booking("now", "2027-01-08", TODAY),
        booking("cancelled", "2027-02-01", "2027-02-02", "cancelled"),
        booking("undated", null, null, "new"),
      ],
      TODAY,
    );
    expect(groups.next?.reference_code).toBe("now");
    expect(references(groups.upcoming)).toEqual(["far", "undated"]);
    expect(references(groups.past)).toEqual(["cancelled", "old"]);
  });

  it("has no next stay when nothing open has a date", () => {
    const groups = groupBookings([booking("undated", null, null, "new")], TODAY);
    expect(groups.next).toBeNull();
    expect(references(groups.upcoming)).toEqual(["undated"]);
  });
});

describe("stayState", () => {
  it("calls a stay ended once its dates pass, and keeps a cancellation", () => {
    expect(stayState(booking("a", "2027-01-08", TODAY), TODAY)).toBe("confirmed");
    expect(stayState(booking("a", "2027-01-05", "2027-01-09"), TODAY)).toBe("ended");
    expect(stayState(booking("a", "2027-01-05", "2027-01-09", "cancelled"), TODAY)).toBe(
      "cancelled",
    );
  });
});

describe("stay dates", () => {
  it("counts nights and days ahead, and uses the hotel's day", () => {
    expect(stayNights(booking("a", "2027-01-30", "2027-02-02"))).toBe(3);
    expect(stayNights(booking("a", null, "2027-02-02"))).toBeNull();
    expect(daysFrom(TODAY, "2027-01-13")).toBe(3);
    expect(formatDaysAhead(1, "en")).toBe("tomorrow");
    expect(hotelTodayIso(new Date("2027-01-10T23:00:00Z"))).toBe("2027-01-11");
  });
});

describe("accountExportHtml", () => {
  const data = {
    exported_at: "2027-01-10T10:00:00Z",
    profile: { display_name: "<script>alert(1)</script>", phone: null, country: "Egypt" },
    bookings: [
      { reference_code: "ITH-1", status: "confirmed", room_label: "Double 1", guests: 2 },
      { reference_code: "ITH-2", status: "new", room_label: "Suite" },
    ],
    deletion_request: null,
  };

  it("writes a readable page and escapes what the guest typed", () => {
    const html = accountExportHtml(data, {
      locale: "en",
      email: "sara@example.com",
      roomName: (reference) => (reference === "ITH-1" ? "Double room 1" : undefined),
    });
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("Double room 1");
    expect(html).toContain("Suite");
    expect(html).toContain("Confirmed");
    expect(html).not.toContain("display_name");
  });

  it("follows the reader's direction", () => {
    const html = accountExportHtml(data, { locale: "ar", email: null, roomName: () => undefined });
    expect(html).toContain('<html lang="ar" dir="rtl">');
  });
});
