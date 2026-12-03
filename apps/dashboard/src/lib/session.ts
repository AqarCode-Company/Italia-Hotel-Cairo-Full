/**
 * Server-only helper. Never import from client components.
 *
 * Returns the verified profile for the signed-in user, or null.
 * Uses getClaims() (not getSession()) to verify the token signature.
 *
 * NOTE: This check is for navigation/UX only. Database RLS remains the
 * real security boundary — every admin-only table is protected there.
 */
import { cache } from "react";
import { createClient } from "./supabase/server";

export type StaffRole = "reception" | "admin";

export interface SessionProfile {
  userId: string;
  role: StaffRole;
  fullName: string;
}

export const getSessionProfile = cache(async (): Promise<SessionProfile | null> => {
  const supabase = await createClient();

  /* getClaims() verifies the token signature — never trust getSession() on the server. */
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !claimsData) return null;

  const userId = claimsData.claims.sub;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name, is_active")
    .eq("id", userId)
    .single();

  if (profileError || !profile) return null;
  if (!profile.is_active) return null;
  if (profile.role !== "reception" && profile.role !== "admin") return null;

  return {
    userId,
    role: profile.role as StaffRole,
    fullName: profile.full_name ?? "",
  };
});

/** Returns true only for the two confirmed role values from the Stage 1 schema. */
export function isAdmin(role: StaffRole): boolean {
  return role === "admin";
}
