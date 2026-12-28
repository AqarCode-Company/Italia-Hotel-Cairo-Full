import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { getAuthBrowserClient } from "./browser-client";
import { getAuthServerClient } from "./server-client";

export type SessionUser = {
  id: string;
  email: string | null;
};

/**
 * Resolves the signed-in visitor from the request cookies. Never throws:
 * missing configuration, expired sessions, and network failures all mean
 * "signed out" to the caller.
 */
export const getSessionUser = createServerFn({ method: "GET" }).handler(
  async (): Promise<SessionUser | null> => {
    const client = getAuthServerClient();
    if (!client) return null;
    try {
      const { data, error } = await client.auth.getClaims();
      if (error || !data) return null;
      const claims = data.claims as { sub?: unknown; email?: unknown };
      if (typeof claims.sub !== "string" || claims.sub.length === 0) return null;
      return {
        id: claims.sub,
        email: typeof claims.email === "string" ? claims.email : null,
      };
    } catch {
      return null;
    }
  },
);

/**
 * Who is signed in, for route guards. The first page load asks the server; later
 * navigations read the session the browser already holds, so moving between
 * pages never waits for a request. This only decides what to show: every data
 * read still checks the visitor on the server.
 */
export async function currentSessionUser(): Promise<SessionUser | null> {
  if (typeof window === "undefined") return getSessionUser();
  const client = getAuthBrowserClient();
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    const user = data.session?.user;
    return user ? { id: user.id, email: user.email ?? null } : null;
  } catch {
    return null;
  }
}

const MAX_NEXT_LENGTH = 512;

function hasControlCharacter(value: string): boolean {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

/**
 * Accepts only same-origin, absolute paths such as "/account". Protocol
 * relative URLs ("//evil.example"), schemes, backslashes, control characters,
 * empty values, and overlong values fall back to the account page.
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (typeof raw !== "string") return "/account";
  const value = raw.trim();
  if (value.length === 0 || value.length > MAX_NEXT_LENGTH) return "/account";
  if (!value.startsWith("/") || value.startsWith("//")) return "/account";
  if (value.includes("\\") || hasControlCharacter(value)) return "/account";
  return value;
}

/** Sends signed-out visitors back to sign-in, preserving the account target. */
export function requireSessionUser(user: SessionUser | null): SessionUser {
  if (!user) {
    throw redirect({ to: "/login", search: { next: "/account" } });
  }
  return user;
}
