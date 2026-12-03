import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only admin client. Uses SUPABASE_SECRET_KEY (sb_secret_...).
 * This key bypasses RLS — it is used ONLY for Auth Admin operations
 * (listUsers, inviteUserByEmail) and must never reach a browser or be
 * passed to any public table query as a shortcut around missing policies.
 *
 * Every caller must verify the caller is an active admin via
 * getSessionProfile() before calling any function in this module.
 *
 * Returns null when SUPABASE_SECRET_KEY is not configured; callers must
 * handle that state and show a localized "not configured" message.
 */
export function createAdminClient() {
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const secret = process.env["SUPABASE_SECRET_KEY"];
  if (!url || !secret) return null;
  return createSupabaseClient(url, secret, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

export function isAdminClientConfigured(): boolean {
  return !!(
    process.env["NEXT_PUBLIC_SUPABASE_URL"] &&
    process.env["SUPABASE_SECRET_KEY"]
  );
}
