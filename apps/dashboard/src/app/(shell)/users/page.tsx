import { getSessionProfile, isAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import { PlaceholderClient } from "@/components/placeholder-client";

export const metadata = { title: "Staff — Italia Hotel Dashboard" };

export default async function UsersPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");
  return <PlaceholderClient pageKey="users" />;
}
