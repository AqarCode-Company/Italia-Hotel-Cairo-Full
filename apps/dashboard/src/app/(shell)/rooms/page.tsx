import { getSessionProfile, isAdmin } from "@/lib/session";
import { redirect } from "next/navigation";
import { PlaceholderClient } from "@/components/placeholder-client";

export const metadata = { title: "Rooms — Italia Hotel Dashboard" };

export default async function RoomsPage() {
  /* Server-side role check. Database RLS is the real security boundary. */
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");
  return <PlaceholderClient pageKey="rooms" />;
}
