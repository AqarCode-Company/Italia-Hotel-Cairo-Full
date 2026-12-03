"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicConfig } from "@/lib/env";

/** Singleton browser client. Never call outside client components. */
export function createClient() {
  const { url, key } = getSupabasePublicConfig();
  return createBrowserClient(url!, key!);
}
