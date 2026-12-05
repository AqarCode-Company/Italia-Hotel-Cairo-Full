import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseAuthConfig } from "./env";

/** Keep auth requests bounded like the public inquiry RPC. */
export const AUTH_REQUEST_TIMEOUT_MS = 8000;

let cachedClient: SupabaseClient | null | undefined;

/**
 * Lazy, cached cookie-session client. Returns null when Supabase is not
 * configured so every auth page can render a quiet notice instead of failing.
 */
export function getAuthBrowserClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;
  const config = getSupabaseAuthConfig();
  if (!config) {
    cachedClient = null;
    return null;
  }
  cachedClient = createBrowserClient(config.url, config.publishableKey, {
    auth: {
      flowType: "pkce",
      persistSession: true,
      autoRefreshToken: true,
      // The callback route exchanges the PKCE code explicitly; letting the
      // client auto-detect the URL too would consume the code twice.
      detectSessionInUrl: false,
    },
    cookieOptions: { path: "/", sameSite: "lax" },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(AUTH_REQUEST_TIMEOUT_MS) }),
    },
  });
  return cachedClient;
}
