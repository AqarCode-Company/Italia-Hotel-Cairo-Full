import { safeNextPath } from "./session";

export type CallbackFailure = "failed" | "missingCode" | "missingVerifier";

/**
 * Only same-origin, absolute paths are honoured after the code exchange;
 * protocol-relative URLs, schemes and malformed values fall back to /account.
 */
export function callbackTarget(next: string | null | undefined): string {
  return safeNextPath(next);
}

/**
 * The first failure that blocks an exchange, or null when the callback can
 * run. A provider error wins over a missing code; a missing browser client
 * only matters when there is a code to exchange.
 */
export function callbackFailureFor(input: {
  code?: string | undefined;
  error?: string | undefined;
  hasClient: boolean;
}): CallbackFailure | null {
  if (input.error) return "failed";
  if (!input.code) return "missingCode";
  if (!input.hasClient) return "missingVerifier";
  return null;
}

/** Maps an exchangeCodeForSession error to the localized failure copy. */
export function exchangeFailureReason(
  error: { message?: string } | null | undefined,
): CallbackFailure {
  return /verifier|storage/i.test(error?.message ?? "") ? "missingVerifier" : "failed";
}

/**
 * The callback can mount twice in development StrictMode; exchange each
 * authorization code at most once.
 */
export function createExchangeGuard(): (code: string) => boolean {
  const exchanged = new Set<string>();
  return (code) => {
    if (exchanged.has(code)) return false;
    exchanged.add(code);
    return true;
  };
}
