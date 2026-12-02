/**
 * Report query helpers. All queries run under the caller's session (RLS).
 * Uses head-only count queries and small select calls; no views or functions.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { cairoToday } from "./dates";

export const MAX_REPORT_DAYS = 366;

export interface ReportRange {
  from: string;
  to: string;
}

/** Clamp and validate a date range. Returns an error string or null. */
export function validateReportRange(
  from: string | null | undefined,
  to: string | null | undefined,
): { range: ReportRange | null; error: string | null } {
  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  if (!from || !ISO_DATE.test(from) || !to || !ISO_DATE.test(to)) {
    return { range: null, error: "rangeError" };
  }
  if (to < from) return { range: null, error: "rangeError" };
  const days = Math.round(
    (new Date(to).getTime() - new Date(from).getTime()) / 86_400_000,
  );
  if (days > MAX_REPORT_DAYS) return { range: null, error: "rangeTooLarge" };
  return { range: { from, to }, error: null };
}

/** Default range: last 30 days ending today (Cairo). */
export function defaultReportRange(): ReportRange {
  const today = cairoToday();
  const from30 = new Date(Date.now() - 29 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return { from: from30, to: today };
}

export interface StatusCount { status: string; count: number }
export interface SourceCount { source: string; count: number }
export interface DailyCount { date: string; count: number }
export interface NationalityCount { group: string; count: number }

export interface ReportData {
  byStatus: StatusCount[];
  bySource: SourceCount[];
  byDay: DailyCount[];
  totalNights: number;
  byNationality: NationalityCount[];
  totalInquiries: number;
  error: string | null;
}

export async function fetchReportData(
  supabase: SupabaseClient,
  range: ReportRange,
): Promise<ReportData> {
  // Fetch the rows we need for aggregation. We select only the columns
  // required; RLS limits results to what this staff user may read.
  // The API default row limit is 1000; we page through to avoid truncation.
  const rows: Array<{
    status: string;
    source: string;
    created_at: string;
    check_in: string | null;
    check_out: string | null;
    nationality_group: string | null;
  }> = [];

  const toTs = range.to + "T23:59:59Z";
  const PAGE = 1000;
  let from = 0;
  let fetched = PAGE;

  while (fetched === PAGE) {
    const { data, error } = await supabase
      .from("inquiries")
      .select("status,source,created_at,check_in,check_out,nationality_group")
      .gte("created_at", range.from)
      .lte("created_at", toTs)
      .range(from, from + PAGE - 1)
      .order("created_at", { ascending: true });

    if (error) return emptyReport(error.message);
    const page = data ?? [];
    rows.push(...page);
    fetched = page.length;
    from += PAGE;
  }

  if (rows.length === 0) {
    return { ...emptyReport(null), error: null };
  }

  // Status counts
  const statusMap = new Map<string, number>();
  const sourceMap = new Map<string, number>();
  const dayMap = new Map<string, number>();
  const nationalityMap = new Map<string, number>();
  let totalNights = 0;

  for (const row of rows) {
    statusMap.set(row.status, (statusMap.get(row.status) ?? 0) + 1);
    sourceMap.set(row.source, (sourceMap.get(row.source) ?? 0) + 1);

    const day = row.created_at.slice(0, 10);
    dayMap.set(day, (dayMap.get(day) ?? 0) + 1);

    if (row.check_in && row.check_out) {
      const nights = Math.round(
        (new Date(row.check_out).getTime() - new Date(row.check_in).getTime()) /
          86_400_000,
      );
      if (nights > 0) totalNights += nights;
    }

    const ng = row.nationality_group ?? "unknown";
    nationalityMap.set(ng, (nationalityMap.get(ng) ?? 0) + 1);
  }

  return {
    byStatus: [...statusMap.entries()].map(([status, count]) => ({ status, count })),
    bySource: [...sourceMap.entries()].map(([source, count]) => ({ source, count })),
    byDay: [...dayMap.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, count]) => ({ date, count })),
    totalNights,
    byNationality: [...nationalityMap.entries()].map(([group, count]) => ({ group, count })),
    totalInquiries: rows.length,
    error: null,
  };
}

function emptyReport(error: string | null): ReportData {
  return {
    byStatus: [],
    bySource: [],
    byDay: [],
    totalNights: 0,
    byNationality: [],
    totalInquiries: 0,
    error,
  };
}
