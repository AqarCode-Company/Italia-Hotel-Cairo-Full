import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchBookableRooms } from "@/lib/inquiry-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { NewInquiryForm } from "./new-inquiry-form";

export const metadata = { title: "New inquiry — Italia Hotel Dashboard" };

export default async function NewInquiryPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const supabase = await createClient();
  const rooms = await fetchBookableRooms(supabase);
  const dict = getDict(DEFAULT_LOCALE);

  return <NewInquiryForm rooms={rooms} dict={dict} />;
}
