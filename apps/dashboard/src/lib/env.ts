/**
 * Returns the names of required env variables that are missing.
 * Never logs or exposes the values themselves.
 */
export function getMissingEnvVars(): string[] {
  const required = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ] as const;
  return required.filter((key) => !process.env[key]);
}

export function envConfigured(): boolean {
  return getMissingEnvVars().length === 0;
}
