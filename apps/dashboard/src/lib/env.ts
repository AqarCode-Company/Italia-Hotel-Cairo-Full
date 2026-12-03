/**
 * Returns the names of required env variables that are missing.
 * Never logs or exposes the values themselves.
 */
export function getMissingEnvVars(): string[] {
  /* Static property access is required so Next.js/Turbopack inlines NEXT_PUBLIC_* vars. */
  const checks: ReadonlyArray<readonly [string, string | undefined]> = [
    ["NEXT_PUBLIC_SUPABASE_URL", process.env["NEXT_PUBLIC_SUPABASE_URL"]],
    [
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    ],
  ];
  return checks.filter(([, value]) => !value).map(([name]) => name);
}

export function envConfigured(): boolean {
  return getMissingEnvVars().length === 0;
}
