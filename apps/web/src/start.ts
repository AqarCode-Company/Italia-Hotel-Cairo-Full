import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";
import { getCookies } from "@tanstack/react-start/server";

import { authConfigured } from "./lib/auth/env";
import { getAuthServerClient } from "./lib/auth/server-client";
import { renderErrorPage } from "./lib/error-page";

function hasSupabaseAuthCookie(): boolean {
  try {
    return Object.keys(getCookies()).some(
      (name) => name.startsWith("sb-") && name.includes("auth-token"),
    );
  } catch {
    return false;
  }
}

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// Refresh expiring sessions once per request when auth cookies are present.
// The server client writes the rotated cookies to this response. Skip the
// Supabase call entirely for anonymous visitors and unconfigured deployments.
const authSessionMiddleware = createMiddleware().server(async ({ next }) => {
  if (!authConfigured() || !hasSupabaseAuthCookie()) return next();
  const client = getAuthServerClient();
  if (!client) return next();
  try {
    await client.auth.getClaims();
  } catch {
    // A failed refresh means signed out; the request itself continues.
  }
  return next();
});

// Request middleware runs on every request; function middleware only runs on server functions.
// Append middleware to these arrays instead of replacing the existing protections.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware, authSessionMiddleware],
}));
