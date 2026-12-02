import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchAuditLog, parseAuditFilters } from "@/lib/admin-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { AuditClient } from "./audit-client";

export const metadata = { title: "Audit log — Italia Hotel Dashboard" };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AuditPage({ searchParams }: PageProps) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const params = await searchParams;
  const filters = parseAuditFilters(params);
  const supabase = await createClient();
  const result = await fetchAuditLog(supabase, filters);
  const dict = getDict(DEFAULT_LOCALE);

  return <AuditClient result={result} filters={filters} dict={dict} />;
}
