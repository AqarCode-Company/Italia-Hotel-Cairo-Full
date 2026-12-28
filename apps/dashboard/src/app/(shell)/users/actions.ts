"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";

type StaffRole = "reception" | "admin";

function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && email.length <= 254;
}

function isValidRole(role: string): role is StaffRole {
  return role === "reception" || role === "admin";
}

function isValidUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/** Check there will still be at least one active admin after a proposed change. */
async function wouldRemoveLastAdmin(
  supabase: SupabaseClient,
  targetUserId: string,
  newRole?: StaffRole,
  newActive?: boolean,
): Promise<boolean> {
  const { data: admins } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true);

  const count = admins?.length ?? 0;
  if (count <= 1) {
    // Only one active admin — check if this operation targets them
    const { data: target } = await supabase
      .from("profiles")
      .select("role,is_active")
      .eq("id", targetUserId)
      .single();
    if (!target) return false;
    if (target.role === "admin" && target.is_active) {
      // demoting or deactivating would leave 0 active admins
      if (newRole === "reception" || newActive === false) return true;
    }
  }
  return false;
}

/** Invite a new staff member by email and create their profile row. */
export async function inviteStaffAction(
  email: string,
  role: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };
  if (!isValidEmail(email)) return { ok: false, error: "errorEmail" };
  if (!isValidRole(role)) return { ok: false, error: "auth" };

  const adminClient = createAdminClient();
  if (!adminClient) return { ok: false, error: "notConfigured" };

  // The link must open the dashboard page that sets a password, not the hotel website.
  // Next.js has already checked that Origin matches this host.
  const origin = (await headers()).get("origin");

  const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
    email,
    origin ? { redirectTo: `${origin}/accept-invite` } : undefined,
  );

  if (inviteError) {
    // "User already registered" maps to a duplicate error
    const msg = inviteError.message?.toLowerCase() ?? "";
    if (msg.includes("already") || msg.includes("registered") || msg.includes("duplicate")) {
      return { ok: false, error: "inviteErrorDuplicate" };
    }
    return { ok: false, error: "inviteError" };
  }

  if (!invited.user) return { ok: false, error: "inviteError" };

  // Create the profile row under the admin's own session (RLS allows admin insert)
  const supabase = await createClient();
  const { error: profileError } = await supabase.from("profiles").insert({
    id: invited.user.id,
    full_name: "",
    role,
  });

  // If the profile already exists (e.g. trigger created it), ignore the conflict
  if (profileError && !profileError.message?.includes("duplicate")) {
    return { ok: false, error: "inviteError" };
  }

  revalidatePath("/users");
  return { ok: true };
}

/** Change the role of an existing staff member. */
export async function changeRoleAction(
  targetUserId: string,
  newRole: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };
  if (!isValidUuid(targetUserId)) return { ok: false, error: "auth" };
  if (!isValidRole(newRole)) return { ok: false, error: "auth" };

  // Cannot change your own role
  if (targetUserId === session.userId) return { ok: false, error: "errorSelf" };

  const supabase = await createClient();

  if (await wouldRemoveLastAdmin(supabase, targetUserId, newRole as StaffRole)) {
    return { ok: false, error: "errorLastAdmin" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: newRole })
    .eq("id", targetUserId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/users");
  return { ok: true };
}

/** Activate or deactivate a staff member. */
export async function setActiveAction(
  targetUserId: string,
  isActive: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };
  if (!isValidUuid(targetUserId)) return { ok: false, error: "auth" };

  // Cannot deactivate yourself
  if (targetUserId === session.userId) return { ok: false, error: "errorSelf" };

  const supabase = await createClient();

  if (!isActive && (await wouldRemoveLastAdmin(supabase, targetUserId, undefined, false))) {
    return { ok: false, error: "errorLastAdmin" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", targetUserId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/users");
  return { ok: true };
}
