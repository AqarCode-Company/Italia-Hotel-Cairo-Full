import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { googleAuthEnabled } from "@/lib/auth/env";
import {
  classifyMagicLinkError,
  isExpectedSignInOutcome,
  requestMagicLink,
} from "@/lib/auth/magic-link";
import { requireSessionUser, safeNextPath } from "@/lib/auth/session";
import { signOutAuthSession } from "@/lib/auth/sign-out";

describe("safeNextPath", () => {
  it("accepts same-origin absolute paths", () => {
    expect(safeNextPath("/account")).toBe("/account");
    expect(safeNextPath("/rooms?lang=en")).toBe("/rooms?lang=en");
  });

  it("rejects protocol-relative, absolute, backslash, empty, and missing values", () => {
    expect(safeNextPath("//evil.example")).toBe("/account");
    expect(safeNextPath("https://evil.example")).toBe("/account");
    expect(safeNextPath("/\\evil")).toBe("/account");
    expect(safeNextPath("")).toBe("/account");
    expect(safeNextPath(null)).toBe("/account");
    expect(safeNextPath(undefined)).toBe("/account");
  });

  it("rejects overlong targets and control characters", () => {
    expect(safeNextPath(`/${"a".repeat(512)}`)).toBe("/account");
    expect(safeNextPath("/account\nnext")).toBe("/account");
  });
});

describe("requireSessionUser", () => {
  it("returns the signed-in user", () => {
    const user = { id: "user-1", email: "guest@example.com" };
    expect(requireSessionUser(user)).toEqual(user);
  });

  it("redirects signed-out visitors to sign-in with the account target", () => {
    let thrown: unknown;
    try {
      requireSessionUser(null);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(Response);
    const redirect = thrown as Response & {
      options?: { to?: string; search?: unknown };
    };
    expect(redirect.options?.to).toBe("/login");
    expect(redirect.options?.search).toEqual({ next: "/account" });
  });
});

describe("googleAuthEnabled", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is false when unset and only true for the exact string", () => {
    vi.stubEnv("VITE_AUTH_GOOGLE_ENABLED", "");
    expect(googleAuthEnabled()).toBe(false);

    vi.stubEnv("VITE_AUTH_GOOGLE_ENABLED", "1");
    expect(googleAuthEnabled()).toBe(false);

    vi.stubEnv("VITE_AUTH_GOOGLE_ENABLED", "TRUE");
    expect(googleAuthEnabled()).toBe(false);

    vi.stubEnv("VITE_AUTH_GOOGLE_ENABLED", "true");
    expect(googleAuthEnabled()).toBe(true);
  });
});

describe("requestMagicLink", () => {
  const redirectTo = "https://hotel.example/auth/callback?next=%2Faccount";

  it("does not create an account from the sign-in tab", async () => {
    const signInWithOtp = vi.fn().mockResolvedValue({ data: {}, error: null });
    const client = { auth: { signInWithOtp } } as unknown as SupabaseClient;

    await requestMagicLink(client, {
      email: "guest@example.com",
      mode: "signin",
      redirectTo,
    });

    expect(signInWithOtp).toHaveBeenCalledWith({
      email: "guest@example.com",
      options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
    });
  });

  it("creates an account from the create-account tab", async () => {
    const signInWithOtp = vi.fn().mockResolvedValue({ data: {}, error: null });
    const client = { auth: { signInWithOtp } } as unknown as SupabaseClient;

    await requestMagicLink(client, {
      email: "guest@example.com",
      mode: "signup",
      redirectTo,
    });

    expect(signInWithOtp).toHaveBeenCalledWith({
      email: "guest@example.com",
      options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
    });
  });
});

describe("isExpectedSignInOutcome", () => {
  it("treats a resolved sign-in error as the expected no-account outcome", () => {
    expect(isExpectedSignInOutcome("signin", { name: "AuthApiError" })).toBe(true);
  });

  it("does not treat sign-up errors as the expected outcome", () => {
    expect(isExpectedSignInOutcome("signup", { name: "AuthApiError" })).toBe(false);
  });

  it("only qualifies sign-in requests and requires a resolved error", () => {
    expect(isExpectedSignInOutcome("signin", null)).toBe(false);
    expect(isExpectedSignInOutcome("signup", null)).toBe(false);
  });
});

describe("classifyMagicLinkError", () => {
  it("keeps unknown-address sign-in neutral", () => {
    expect(classifyMagicLinkError("signin", { name: "AuthApiError", status: 400 })).toBe("neutral");
  });

  it("surfaces mail delivery failures instead of the neutral state", () => {
    const error = {
      name: "AuthApiError",
      status: 500,
      code: "unexpected_failure",
      message: "Error sending confirmation email",
    };
    expect(classifyMagicLinkError("signin", error)).toBe("emailFailed");
    expect(classifyMagicLinkError("signup", error)).toBe("emailFailed");
    expect(classifyMagicLinkError("signin", "SMTP connection refused")).toBe("emailFailed");
  });

  it("surfaces rate limits on both tabs", () => {
    const error = {
      name: "AuthApiError",
      status: 429,
      code: "over_email_send_rate_limit",
      message: "Email rate limit exceeded",
    };
    expect(classifyMagicLinkError("signin", error)).toBe("rateLimited");
    expect(classifyMagicLinkError("signup", error)).toBe("rateLimited");
    expect(classifyMagicLinkError("signin", "only request this after 60 seconds")).toBe(
      "rateLimited",
    );
  });

  it("prefers the rate limit when an error carries both signals", () => {
    expect(
      classifyMagicLinkError("signin", {
        status: 429,
        message: "Error sending confirmation email: rate limit",
      }),
    ).toBe("rateLimited");
  });

  it("uses the generic failure for other sign-up errors", () => {
    expect(classifyMagicLinkError("signup", { status: 400, message: "invalid email" })).toBe(
      "generic",
    );
  });
});

describe("signOutAuthSession", () => {
  function clientWith(signOut: () => Promise<{ error: unknown }>) {
    return { auth: { signOut } } as unknown as SupabaseClient;
  }

  it("reports success only when Supabase returns no error", async () => {
    const result = await signOutAuthSession(clientWith(async () => ({ error: null })));
    expect(result).toBe(true);
  });

  it("reports failure when Supabase resolves with an error", async () => {
    await expect(
      signOutAuthSession(clientWith(async () => ({ error: { message: "unavailable" } }))),
    ).resolves.toBe(false);
  });

  it("reports failure on a thrown request or a missing client", async () => {
    await expect(
      signOutAuthSession(
        clientWith(async () => {
          throw new Error("offline");
        }),
      ),
    ).resolves.toBe(false);
    await expect(signOutAuthSession(null)).resolves.toBe(false);
  });
});

describe("auth routes", () => {
  const router = () =>
    createRouter({
      routeTree,
      context: { queryClient: new QueryClient(), user: null },
    });

  it.each(["/login", "/signup", "/account", "/auth/callback"])(
    "resolves %s instead of falling back to not found",
    (path) => {
      const matches = router().matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    },
  );
});
