import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Clears the persisted Supabase session. `signOut` resolves with `{ error }`
 * for API failures instead of throwing, so callers must only treat the visitor
 * as signed out when it really succeeded; otherwise stale auth cookies would
 * bring the same session back on the next server render.
 */
export async function signOutAuthSession(client: SupabaseClient | null): Promise<boolean> {
  if (!client) return false;
  try {
    const { error } = await client.auth.signOut();
    return error === null;
  } catch {
    return false;
  }
}

/**
 * Revokes the refresh tokens on every device for this account. Same contract:
 * a resolved `{ error }` is a failure, never a silent success.
 */
export async function signOutEverywhere(client: SupabaseClient | null): Promise<boolean> {
  if (!client) return false;
  try {
    const { error } = await client.auth.signOut({ scope: "global" });
    return error === null;
  } catch {
    return false;
  }
}
