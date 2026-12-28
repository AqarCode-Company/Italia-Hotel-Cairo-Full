import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 proxy (renamed from middleware.ts in Next.js 15 and earlier).
 * Refreshes the Supabase Auth session on every request and redirects
 * unauthenticated visitors to /login.
 *
 * IMPORTANT: Always return supabaseResponse (or a copy of its cookies + cache
 * headers). Returning an earlier response loses the refreshed cookies and
 * signs the user out on the next request.
 *
 * Uses getClaims() — not getSession() — to verify the token signature.
 *
 * If Supabase env vars are missing, skip auth logic so RootLayout can render
 * the SetupPage instead of throwing an Internal Server Error.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicPath =
    pathname === "/login" ||
    pathname === "/accept-invite" ||
    pathname === "/no-access" ||
    pathname === "/setup" ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api");

  const supabaseUrl = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const supabaseKey =
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ||
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"];

  /* Missing env → let the request through. RootLayout shows SetupPage. */
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        supabaseResponse = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          supabaseResponse.cookies.set(name, value, options);
        }
        /* Apply cache headers so CDNs never cache a response with session cookies. */
        for (const header of ["cache-control", "expires", "pragma"] as const) {
          const value = supabaseResponse.headers.get(header);
          if (value) supabaseResponse.headers.set(header, value);
        }
      },
    },
  });

  /* Refresh session — getClaims() verifies the token signature. */
  let claimsData;
  try {
    const result = await supabase.auth.getClaims();
    claimsData = result.data;
  } catch {
    /* Network / invalid key / etc. Treat as unauthenticated; do not 500. */
    claimsData = null;
  }

  if (!claimsData && !isPublicPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    const redirect = NextResponse.redirect(loginUrl);
    /* Copy refreshed cookies and cache headers onto the redirect. */
    for (const cookie of supabaseResponse.cookies.getAll()) {
      redirect.cookies.set(cookie.name, cookie.value, cookie);
    }
    for (const header of ["cache-control", "expires", "pragma"] as const) {
      const value = supabaseResponse.headers.get(header);
      if (value) redirect.headers.set(header, value);
    }
    return redirect;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|fonts|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
