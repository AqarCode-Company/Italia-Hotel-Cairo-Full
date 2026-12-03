"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionProfile, isAdmin } from "@/lib/session";

/** Update price_egp or price_usd on a rate plan. Admin only; runs under RLS. */
export async function updateRatePriceAction(
  planId: string,
  field: "price_egp" | "price_usd",
  value: number | null,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };

  // Validate planId against the known DB values (text PK, not a uuid)
  if (!/^[a-z0-9_-]{1,40}$/.test(planId)) return { ok: false, error: "invalid" };

  if (value !== null) {
    if (value < 0) return { ok: false, error: "validationPositive" };
    // Check max 2 decimal places
    if (Math.round(value * 100) !== value * 100) return { ok: false, error: "validationDecimals" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("rate_plans")
    .update({ [field]: value })
    .eq("id", planId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/rates");
  return { ok: true };
}
