import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import {
  validateReportRange,
  defaultReportRange,
  fetchReportData,
} from "@/lib/report-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { ReportsClient } from "./reports-client";

export const metadata = { title: "Reports — Italia Hotel Dashboard" };

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ReportsPage({ searchParams }: PageProps) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const params = await searchParams;
  const getString = (k: string) => {
    const v = params[k];
    return typeof v === "string" ? v.trim() : null;
  };

  const rawFrom = getString("from");
  const rawTo = getString("to");
  const defaults = defaultReportRange();

  const { range, error: rangeError } = rawFrom && rawTo
    ? validateReportRange(rawFrom, rawTo)
    : { range: defaults, error: null };

  const supabase = await createClient();
  const data = range ? await fetchReportData(supabase, range) : null;
  const dict = getDict(DEFAULT_LOCALE);

  return (
    <ReportsClient
      data={data}
      range={range ?? defaults}
      rangeError={rangeError}
      dict={dict}
    />
  );
}
