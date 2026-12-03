import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/env";

/**
 * Server-only Supabase client. Create a new instance per request.
 * Never import this in client components.
 */
export const createClient = cache(async () => {
  const cookieStore = await cookies();
  const { url, key } = getSupabasePublicConfig();
  return createServerClient(
    url!,
    key!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            /* setAll is called from Server Components where cookies can't be set.
               The proxy handles writing the refreshed session on every request. */
          }
        },
      },
    },
  );
});
