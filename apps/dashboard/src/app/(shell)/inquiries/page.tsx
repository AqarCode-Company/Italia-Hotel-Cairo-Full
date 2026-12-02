import { getSessionProfile } from "@/lib/session";
import { redirect } from "next/navigation";
import { PlaceholderClient } from "@/components/placeholder-client";

export const metadata = { title: "Inquiries — Italia Hotel Dashboard" };

export default async function InquiriesPage() {
  const session = await getSessionProfile();
  /* Both roles can access inquiries */
  if (!session) redirect("/login");
  return <PlaceholderClient pageKey="inquiries" />;
}
