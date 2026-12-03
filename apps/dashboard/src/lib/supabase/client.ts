"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Singleton browser client. Never call outside client components. */
export function createClient() {
  return createBrowserClient(
    process.env["NEXT_PUBLIC_SUPABASE_URL"]!,
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]!,
  );
}
