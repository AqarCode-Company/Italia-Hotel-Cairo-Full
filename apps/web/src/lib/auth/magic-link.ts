import type { SupabaseClient } from "@supabase/supabase-js";

export type AuthMode = "signin" | "signup";

/**
 * How the auth page should present a failed magic-link request:
 * - `neutral`: the indistinguishable "check your email" confirmation for an
 *   unknown address on the sign-in tab (anti-enumeration).
 * - `emailFailed`: Supabase could not hand the message to the mail provider.
 * - `rateLimited`: too many messages were requested recently.
 * - `generic`: anything else.
 */
export type MagicLinkFailure = "neutral" | "emailFailed" | "rateLimited" | "generic";

const RATE_LIMIT_PATTERN = /rate.?limit|too many requests|only request this after/i;
const EMAIL_FAILURE_MESSAGE = /error sending|sending.*email|confirmation email|smtp|mailer/i;
const EMAIL_FAILURE_CODE = /email.*(send|smtp|mailer)|smtp|mailer/i;

interface ErrorDetails {
  message: string;
  code: string;
  status: number | undefined;
}

function errorDetails(error: unknown): ErrorDetails {
  if (typeof error === "string") return { message: error, code: "", status: undefined };
  if (!error || typeof error !== "object") {
    return { message: "", code: "", status: undefined };
  }
  const record = error as Record<string, unknown>;
  return {
    message: typeof record["message"] === "string" ? record["message"] : "",
    code: typeof record["code"] === "string" ? record["code"] : "",
    status: typeof record["status"] === "number" ? record["status"] : undefined,
  };
}

/**
 * Separates real delivery failures from the expected no-account answer.
 * Only the sign-in tab keeps the neutral confirmation, and only when the
 * error is not an explicit rate limit or mail-delivery failure; those are
 * independent of whether the address exists and must stay actionable.
 */
export function classifyMagicLinkError(mode: AuthMode, error: unknown): MagicLinkFailure {
  const { message, code, status } = errorDetails(error);
  if (status === 429 || RATE_LIMIT_PATTERN.test(code) || RATE_LIMIT_PATTERN.test(message)) {
    return "rateLimited";
  }
  if (
    (status !== undefined && status >= 500) ||
    EMAIL_FAILURE_CODE.test(code) ||
    EMAIL_FAILURE_MESSAGE.test(message)
  ) {
    return "emailFailed";
  }
  return mode === "signin" ? "neutral" : "generic";
}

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
  return error != null && classifyMagicLinkError(mode, error) === "neutral";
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
