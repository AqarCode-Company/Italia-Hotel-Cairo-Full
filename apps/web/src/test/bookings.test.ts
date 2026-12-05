import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import {
  BOOKING_LIST_COLUMNS,
  claimableEmail,
  emailsMatchForClaim,
  listMyBookings,
  myBookingsQueryKey,
} from "@/lib/bookings";

describe("BOOKING_LIST_COLUMNS", () => {
  it("lists exactly the allowed booking columns", () => {
    expect(BOOKING_LIST_COLUMNS.split(",").map((column) => column.trim())).toEqual([
      "reference_code",
      "room_label",
      "check_in",
      "check_out",
      "guests",
      "status",
      "created_at",
    ]);
  });
});

describe("listMyBookings", () => {
  it("selects only the allowed columns, newest first, on the visitor's client", async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });

    await listMyBookings({ from } as unknown as SupabaseClient);

    expect(from).toHaveBeenCalledWith("inquiries");
    expect(select).toHaveBeenCalledWith(BOOKING_LIST_COLUMNS);
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false });
  });
});

describe("myBookingsQueryKey", () => {
  it("includes the user id so accounts never share cached rows", () => {
    expect(myBookingsQueryKey("user-1")).toContain("user-1");
    expect(myBookingsQueryKey("user-1")).not.toEqual(myBookingsQueryKey("user-2"));
  });
});

describe("claim eligibility", () => {
  it("uses an email only when it is confirmed and non-empty", () => {
    expect(claimableEmail(" Guest@Example.com ", true)).toBe("guest@example.com");
    expect(claimableEmail("guest@example.com", false)).toBeNull();
    expect(claimableEmail("   ", true)).toBeNull();
    expect(claimableEmail(null, true)).toBeNull();
    expect(claimableEmail(undefined, true)).toBeNull();
  });

  it("compares trimmed and case-insensitively, and never matches empty values", () => {
    expect(emailsMatchForClaim(" Guest@Example.com ", "guest@example.com")).toBe(true);
    expect(emailsMatchForClaim("guest@example.com", "other@example.com")).toBe(false);
    expect(emailsMatchForClaim("", "")).toBe(false);
    expect(emailsMatchForClaim(null, "guest@example.com")).toBe(false);
  });
});
