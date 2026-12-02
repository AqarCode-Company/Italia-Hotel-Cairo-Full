import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Lazy publishable-key client for the public site. The site has no login, so
 * sessions are not persisted and tokens are never refreshed. Returns null
 * when the environment variables are missing so callers can fall back to the
 * WhatsApp-only flow. The client is created once on first use and cached.
 */
let cachedClient: SupabaseClient | null = null;

export const SUPABASE_RPC_TIMEOUT_MS = 8000;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !publishableKey) return null;
  cachedClient = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(SUPABASE_RPC_TIMEOUT_MS) }),
    },
  });
  return cachedClient;
}
