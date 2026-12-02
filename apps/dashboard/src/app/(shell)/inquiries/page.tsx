import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { parseFilters, fetchInquiryList } from "@/lib/inquiry-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { InquiryListClient } from "./inquiry-list-client";

export const metadata = { title: "Inquiries — Italia Hotel Dashboard" };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function InquiriesPage({ searchParams }: PageProps) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const params = await searchParams;
  const filters = parseFilters(params);
  const supabase = await createClient();
  const result = await fetchInquiryList(supabase, filters);

  const dict = getDict(DEFAULT_LOCALE);

  return (
    <InquiryListClient
      initialResult={result}
      initialFilters={filters}
      dict={dict}
    />
  );
}
