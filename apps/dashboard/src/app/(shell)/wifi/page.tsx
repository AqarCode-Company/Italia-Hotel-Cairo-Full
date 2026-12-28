import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchWifi } from "@/lib/admin-queries";
import { WifiClient } from "./wifi-client";

export const metadata = { title: "Wi-Fi — Italia Hotel Dashboard" };

export default async function WifiPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const { wifi, failed } = await fetchWifi(await createClient());
  return <WifiClient wifi={wifi} failed={failed} />;
}
