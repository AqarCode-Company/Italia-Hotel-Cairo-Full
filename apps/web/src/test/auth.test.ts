import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { googleAuthEnabled } from "@/lib/auth/env";
import { requireSessionUser, safeNextPath } from "@/lib/auth/session";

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
