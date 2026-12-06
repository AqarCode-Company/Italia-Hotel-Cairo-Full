import { describe, expect, it } from "vitest";

import {
  callbackFailureFor,
  callbackTarget,
  createExchangeGuard,
  exchangeFailureReason,
} from "@/lib/auth/callback";

describe("callbackTarget", () => {
  it("keeps same-origin absolute paths", () => {
    expect(callbackTarget("/account/bookings/ABC123")).toBe("/account/bookings/ABC123");
    expect(callbackTarget("/account?tab=security")).toBe("/account?tab=security");
  });

  it("falls back to /account for cross-origin or malformed targets", () => {
    expect(callbackTarget("https://evil.example/account")).toBe("/account");
    expect(callbackTarget("//evil.example/account")).toBe("/account");
    expect(callbackTarget("/\\evil.example")).toBe("/account");
    expect(callbackTarget("/account\nSet-Cookie: session=stolen")).toBe("/account");
    expect(callbackTarget("")).toBe("/account");
    expect(callbackTarget(null)).toBe("/account");
    expect(callbackTarget(undefined)).toBe("/account");
  });
});

describe("callbackFailureFor", () => {
  it("reports a provider error before a missing code", () => {
    expect(callbackFailureFor({ error: "access_denied", hasClient: true })).toBe("failed");
    expect(callbackFailureFor({ code: "abc", error: "access_denied", hasClient: false })).toBe(
      "failed",
    );
  });

  it("requires a code", () => {
    expect(callbackFailureFor({ hasClient: true })).toBe("missingCode");
  });

  it("requires the browser client before exchanging", () => {
    expect(callbackFailureFor({ code: "abc", hasClient: false })).toBe("missingVerifier");
  });

  it("returns null when the exchange can run", () => {
    expect(callbackFailureFor({ code: "abc", hasClient: true })).toBeNull();
  });
});

describe("exchangeFailureReason", () => {
  it("maps missing PKCE verifier or storage errors", () => {
    expect(exchangeFailureReason({ message: "PKCE code verifier not found" })).toBe(
      "missingVerifier",
    );
    expect(exchangeFailureReason({ message: "storage unavailable" })).toBe("missingVerifier");
  });

  it("maps everything else to the generic failure", () => {
    expect(exchangeFailureReason({ message: "invalid grant" })).toBe("failed");
    expect(exchangeFailureReason({})).toBe("failed");
    expect(exchangeFailureReason(null)).toBe("failed");
    expect(exchangeFailureReason(undefined)).toBe("failed");
  });
});

describe("createExchangeGuard", () => {
  it("allows each authorization code once", () => {
    const shouldExchange = createExchangeGuard();
    expect(shouldExchange("code-a")).toBe(true);
    expect(shouldExchange("code-a")).toBe(false);
    expect(shouldExchange("code-b")).toBe(true);
  });

  it("keeps independent state per guard", () => {
    const first = createExchangeGuard();
    const second = createExchangeGuard();
    expect(first("code-a")).toBe(true);
    expect(second("code-a")).toBe(true);
  });
});
