/**
 * Returns the public Supabase URL and key from static env lookups.
 * Accepts either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.
 */
export function getSupabasePublicConfig(): {
  url: string | undefined;
  key: string | undefined;
} {
  return {
    url: process.env["NEXT_PUBLIC_SUPABASE_URL"],
    key:
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ||
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"],
  };
}

/**
 * Returns the names of required env variables that are missing.
 * Never logs or exposes the values themselves.
 */
export function getMissingEnvVars(): string[] {
  const { url, key } = getSupabasePublicConfig();
  const missing: string[] = [];
  if (!url) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!key) missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  return missing;
}

export function envConfigured(): boolean {
  return getMissingEnvVars().length === 0;
}
