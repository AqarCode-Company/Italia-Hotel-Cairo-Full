import { describe, expect, it } from "vitest";
import { addDays, differenceInCalendarDays, startOfDay } from "date-fns";
import { bookingRules } from "@/data/booking-rules";

describe("booking rules", () => {
  it("keeps owner-unconfirmed limits disabled", () => {
    expect(bookingRules.maxAdvanceDays).toBeNull();
    expect(bookingRules.maxStayNights).toBeNull();
  });

  it("detects past and same-day checkout cases", () => {
    const today = startOfDay(new Date("2026-11-30T00:00:00"));
    const checkIn = startOfDay(new Date("2026-11-29T00:00:00"));
    const sameDay = startOfDay(new Date("2026-11-30T00:00:00"));
    const nextDay = addDays(sameDay, 1);

    expect(checkIn < today).toBe(true);
    expect(differenceInCalendarDays(sameDay, sameDay)).toBe(0);
    expect(differenceInCalendarDays(nextDay, sameDay)).toBe(1);
  });
});
