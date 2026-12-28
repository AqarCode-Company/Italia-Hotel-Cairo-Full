import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import { BOOKING_LIST_COLUMNS, listMyBookings } from "@/lib/bookings";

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
