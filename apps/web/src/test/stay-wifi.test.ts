import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import type { BookingStatus, BookingSummary } from "@/lib/bookings";
import { loadStayWifi, wifiQrText } from "@/lib/stay-wifi";

const booking = (status: BookingStatus): BookingSummary => ({
  reference_code: "IHC-1",
  room_id: null,
  room_label: null,
  check_in: null,
  check_out: null,
  guests: null,
  status,
  created_at: "2026-01-01T00:00:00Z",
});

const clientWith = (rpc: () => Promise<unknown>) => {
  const spy = vi.fn(rpc);
  return { client: { rpc: spy } as unknown as SupabaseClient, spy };
};

describe("loadStayWifi", () => {
  it("returns the row the database allows", async () => {
    const { client } = clientWith(async () => ({
      data: [{ ssid: "Net", password: "secret-12" }],
      error: null,
    }));
    expect(await loadStayWifi(client, [booking("confirmed")])).toEqual({
      ssid: "Net",
      password: "secret-12",
    });
  });

  it("does not ask without a confirmed booking", async () => {
    const { client, spy } = clientWith(async () => ({ data: [], error: null }));
    expect(await loadStayWifi(client, [booking("new"), booking("cancelled")])).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it("shows nothing outside the stay, before the migration, or on a network failure", async () => {
    const confirmed = [booking("confirmed")];
    const empty = clientWith(async () => ({ data: [], error: null }));
    const missing = clientWith(async () => ({ data: null, error: { code: "PGRST202" } }));
    const offline = clientWith(async () => {
      throw new Error("offline");
    });
    expect(await loadStayWifi(empty.client, confirmed)).toBeNull();
    expect(await loadStayWifi(missing.client, confirmed)).toBeNull();
    expect(await loadStayWifi(offline.client, confirmed)).toBeNull();
  });
});

describe("wifiQrText", () => {
  it("escapes the characters the format reserves", () => {
    expect(wifiQrText({ ssid: "Italia; Guest", password: 'a:b,c\\d"e' })).toBe(
      'WIFI:T:WPA;S:Italia\\; Guest;P:a\\:b\\,c\\\\d\\"e;;',
    );
  });

  it("marks an open network", () => {
    expect(wifiQrText({ ssid: "Lobby", password: null })).toBe("WIFI:T:nopass;S:Lobby;;");
  });
});
