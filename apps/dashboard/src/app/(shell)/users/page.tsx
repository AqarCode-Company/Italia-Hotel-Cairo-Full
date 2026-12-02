import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { UsersClient } from "./users-client";

export const metadata = { title: "Staff — Italia Hotel Dashboard" };

export interface ProfileRow {
  id: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface StaffUser {
  id: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  email: string | null;
  last_sign_in_at: string | null;
}

export default async function UsersPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const dict = getDict(DEFAULT_LOCALE);
  const configured = isAdminClientConfigured();

  if (!configured) {
    return <UsersClient staff={[]} currentUserId={session.userId} configured={false} dict={dict} />;
  }

  // Read profiles under the admin's own session (RLS allows admin to read all)
  const supabase = await createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,full_name,role,is_active,created_at")
    .order("created_at");

  const profileList = (profiles ?? []) as ProfileRow[];

  // Fetch auth users through Admin client for email + last_sign_in
  const adminClient = createAdminClient()!;
  const authUsers: Array<{ id: string; email?: string; last_sign_in_at?: string }> = [];

  let page = 1;
  const perPage = 50;
  let fetching = true;
  while (fetching) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
    if (error || !data) break;
    authUsers.push(...data.users);
    fetching = data.users.length === perPage;
    page++;
  }

  const authMap = new Map(
    authUsers.map((u) => [u.id, { email: u.email ?? null, last_sign_in_at: u.last_sign_in_at ?? null }]),
  );

  const staff: StaffUser[] = profileList.map((p) => ({
    ...p,
    email: authMap.get(p.id)?.email ?? null,
    last_sign_in_at: authMap.get(p.id)?.last_sign_in_at ?? null,
  }));

  return (
    <UsersClient
      staff={staff}
      currentUserId={session.userId}
      configured={true}
      dict={dict}
    />
  );
}
