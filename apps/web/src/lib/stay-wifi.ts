import type { SupabaseClient } from "@supabase/supabase-js";

import type { BookingSummary } from "./bookings";

/** password null means the network is open. */
export interface StayWifi {
  ssid: string;
  password: string | null;
}

/**
 * Hotel Wi-Fi for the signed-in guest. The database decides who gets it: the
 * RPC returns a row only from check-in day to check-out day of a confirmed
 * booking. Any failure means no card, so it never blocks the account page.
 */
export async function loadStayWifi(
  client: SupabaseClient,
  bookings: BookingSummary[],
): Promise<StayWifi | null> {
  if (!bookings.some((booking) => booking.status === "confirmed")) return null;
  try {
    const { data, error } = await client.rpc("get_my_stay_wifi");
    const row = !error && Array.isArray(data) ? data[0] : null;
    if (typeof row?.ssid !== "string") return null;
    return { ssid: row.ssid, password: typeof row.password === "string" ? row.password : null };
  } catch {
    return null;
  }
}

/** The text phone cameras read as "join this network". */
export function wifiQrText({ ssid, password }: StayWifi): string {
  const escape = (value: string) => value.replace(/[\\;,:"]/g, "\\$&");
  return password === null
    ? `WIFI:T:nopass;S:${escape(ssid)};;`
    : `WIFI:T:WPA;S:${escape(ssid)};P:${escape(password)};;`;
}
