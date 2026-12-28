import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { BOOKING_LIST_COLUMNS, getMyBookingByReference, listMyBookings } from "@/lib/bookings";

describe("BOOKING_LIST_COLUMNS", () => {
  it("lists exactly the allowed booking columns", () => {
    expect(BOOKING_LIST_COLUMNS.split(",").map((column) => column.trim())).toEqual([
      "reference_code",
      "room_id",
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
  it("asks for the visitor's own bookings only, so staff do not see every guest's", async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null });
    const neq = vi.fn().mockReturnValue({ order });
    const eq = vi.fn().mockReturnValue({ neq });
    const select = vi.fn().mockReturnValue({ eq });
    const from = vi.fn().mockReturnValue({ select });

    await listMyBookings({ from } as unknown as SupabaseClient, "user-1");

    expect(from).toHaveBeenCalledWith("inquiries");
    expect(select).toHaveBeenCalledWith(BOOKING_LIST_COLUMNS);
    expect(eq).toHaveBeenCalledWith("user_id", "user-1");
    expect(neq).toHaveBeenCalledWith("source", "contact_form");
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false });
  });
});

describe("getMyBookingByReference", () => {
  it("filters by the visitor as well as the reference", async () => {
    const query = { eq: vi.fn(), maybeSingle: async () => ({ data: null, error: null }) };
    query.eq.mockReturnValue(query);
    const client = { from: () => ({ select: () => query }) } as unknown as SupabaseClient;

    await expect(getMyBookingByReference(client, "ITH-1", "user-1")).resolves.toBeNull();
    expect(query.eq.mock.calls).toEqual([
      ["reference_code", "ITH-1"],
      ["user_id", "user-1"],
    ]);
  });
});
