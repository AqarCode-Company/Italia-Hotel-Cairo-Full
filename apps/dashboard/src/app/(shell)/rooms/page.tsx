import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchRooms } from "@/lib/admin-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { RoomsClient } from "./rooms-client";

export const metadata = { title: "Rooms — Italia Hotel Dashboard" };

export default async function RoomsPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const supabase = await createClient();
  const rooms = await fetchRooms(supabase);
  const dict = getDict(DEFAULT_LOCALE);

  return <RoomsClient rooms={rooms} dict={dict} />;
}
