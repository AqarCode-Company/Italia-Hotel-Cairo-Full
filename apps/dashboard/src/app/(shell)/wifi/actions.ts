"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { validateWifi, type WifiErrors } from "@/lib/wifi";

/** Save the one hotel Wi-Fi row. Admin only; runs under RLS. */
export async function saveWifiAction(
  ssid: string,
  password: string | null,
): Promise<{ ok: boolean; errors?: WifiErrors }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false };

  if (typeof ssid !== "string" || (password !== null && typeof password !== "string")) {
    return { ok: false };
  }
  const errors = validateWifi({ ssid, password });
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const supabase = await createClient();
  const { error } = await supabase.from("hotel_wifi").upsert({ id: true, ssid, password });
  if (error) return { ok: false };
  revalidatePath("/wifi");
  return { ok: true };
}
