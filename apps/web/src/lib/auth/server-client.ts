import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getCookies, setCookie, setResponseHeader } from "@tanstack/react-start/server";

import { AUTH_REQUEST_TIMEOUT_MS } from "./browser-client";
import { getSupabaseAuthConfig } from "./env";

/**
 * Per-request server client backed by the incoming cookie header. Never cache
 * this instance across requests: refreshed cookies must be written to the
 * response of the request that triggered the refresh.
 */
export function getAuthServerClient(): SupabaseClient | null {
  const config = getSupabaseAuthConfig();
  if (!config) return null;
  return createServerClient(config.url, config.publishableKey, {
    auth: { flowType: "pkce" },
    cookieOptions: { path: "/", sameSite: "lax" },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(AUTH_REQUEST_TIMEOUT_MS) }),
    },
    cookies: {
      getAll() {
        return Object.entries(getCookies()).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value, options } of cookiesToSet) {
          setCookie(name, value, options);
        }
        // Auth responses must never be cached by a CDN or reverse proxy.
        for (const [name, value] of Object.entries(headers)) {
          setResponseHeader(name, value);
        }
      },
    },
  });
}
