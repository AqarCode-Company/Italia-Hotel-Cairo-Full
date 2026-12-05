import type { SupabaseClient } from "@supabase/supabase-js";

export type AuthMode = "signin" | "signup";

/**
 * Only the create-account tab may create a Supabase user. Sign-in must stay a
 * sign-in: an unknown email should not silently register a new guest account.
 */
export function shouldCreateUser(mode: AuthMode): boolean {
  return mode === "signup";
}

/** Sends the magic link with the create-user flag that matches the active tab. */
export function requestMagicLink(
  client: SupabaseClient,
  { email, mode, redirectTo }: { email: string; mode: AuthMode; redirectTo: string },
) {
  return client.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
      shouldCreateUser: shouldCreateUser(mode),
    },
  });
}
