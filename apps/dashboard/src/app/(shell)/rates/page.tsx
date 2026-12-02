import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchRatePlans } from "@/lib/admin-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { RatesClient } from "./rates-client";

export const metadata = { title: "Rate plans — Italia Hotel Dashboard" };

export default async function RatesPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const supabase = await createClient();
  const ratePlans = await fetchRatePlans(supabase);
  const dict = getDict(DEFAULT_LOCALE);

  return <RatesClient ratePlans={ratePlans} dict={dict} />;
}
