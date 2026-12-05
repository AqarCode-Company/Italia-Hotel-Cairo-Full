/**
 * Publishable Supabase settings shared by the browser and server auth clients.
 * The secret key must never be referenced here: everything in the web app is
 * either public or protected by RLS and session cookies.
 */
export interface SupabaseAuthConfig {
  url: string;
  publishableKey: string;
}

export function getSupabaseAuthConfig(): SupabaseAuthConfig | null {
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const publishableKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

/** True when both public Supabase variables are present. */
export function authConfigured(): boolean {
  return getSupabaseAuthConfig() !== null;
}

/**
 * Only controls whether the Google button renders. Keep it false until the
 * Google provider is enabled in the Supabase dashboard, otherwise the button
 * would lead visitors into a provider error.
 */
export function googleAuthEnabled(): boolean {
  return import.meta.env["VITE_AUTH_GOOGLE_ENABLED"] === "true";
}
