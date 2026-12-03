import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchOverviewCounts } from "@/lib/inquiry-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { OverviewClient } from "./overview-client";

export const metadata = { title: "Overview — Italia Hotel Dashboard" };

export default async function OverviewPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const supabase = await createClient();
  const counts = await fetchOverviewCounts(supabase);
  const dict = getDict(DEFAULT_LOCALE);

  return <OverviewClient fullName={session.fullName} counts={counts} dict={dict} />;
}
