import type { SupabaseClient } from "@supabase/supabase-js";

export type AuthMode = "signin" | "signup";

/**
 * Only the create-account tab may create a Supabase user. Sign-in must stay a
 * sign-in: an unknown email should not silently register a new guest account.
 */
export function shouldCreateUser(mode: AuthMode): boolean {
  return mode === "signup";
}

/**
 * With `shouldCreateUser: false` (sign-in), Supabase resolves with an error when
 * the email address has no eligible account, while registered addresses that support
 * email auth reach the sent state. That error is the expected sign-in outcome, not a
 * delivery failure, so callers must keep the sign-in UX response indistinguishable
 * (neutral confirmation) instead of rendering a failure — otherwise the visible branch
 * would let unauthenticated visitors probe which emails are registered (enumeration).
 */
export function isExpectedSignInOutcome(mode: AuthMode, error: unknown): boolean {
  return mode === "signin" && error != null;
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
