/**
 * Server-side query helpers for the inquiry pages.
 * All reads run through the staff session's Supabase client (RLS enforced).
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { sanitizeSearch } from "./search";
import {
  ALL_STATUSES,
  MANUAL_SOURCES,
  PAGE_SIZE,
  type InquiryFilters,
  type InquiryRow,
  type InquirySource,
  type InquiryStatus,
  type NoteRow,
  type HistoryRow,
  type RoomRow,
} from "./inquiry-types";

/** Parse and validate URL searchParams into InquiryFilters. Unknown values are ignored. */
export function parseFilters(params: Record<string, string | string[] | undefined>): InquiryFilters {
  const getString = (k: string) => {
    const v = params[k];
    return typeof v === "string" ? v.trim() : "";
  };

  const getStrings = (k: string): string[] => {
    const v = params[k];
    if (Array.isArray(v)) return v.map((s) => s.trim()).filter(Boolean);
    if (typeof v === "string") return v.split(",").map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const rawStatuses = getStrings("status");
  const statuses = rawStatuses.filter((s): s is InquiryStatus =>
    (ALL_STATUSES as string[]).includes(s),
  );

  const allSources: InquirySource[] = ["web_form", "whatsapp", "phone", "walk_in", "manual"];
  const rawSources = getStrings("source");
  const sources = rawSources.filter((s): s is InquirySource =>
    (allSources as string[]).includes(s),
  );

  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  const checkInFrom = ISO_DATE.test(getString("check_in_from")) ? getString("check_in_from") : null;
  const checkInTo = ISO_DATE.test(getString("check_in_to")) ? getString("check_in_to") : null;
  const createdFrom = ISO_DATE.test(getString("created_from")) ? getString("created_from") : null;
  const createdTo = ISO_DATE.test(getString("created_to")) ? getString("created_to") : null;

  const search = sanitizeSearch(getString("q"));
  const rawPage = parseInt(getString("page"), 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  return {
    statuses: statuses.length > 0 ? statuses : ["new"],
    sources,
    checkInFrom,
    checkInTo,
    createdFrom,
    createdTo,
    search,
    page,
  };
}

export type InquiryListRow = Pick<
  InquiryRow,
  | "id"
  | "reference_code"
  | "status"
  | "source"
  | "room_label"
  | "check_in"
  | "check_out"
  | "guest_name"
  | "created_at"
>;

export interface InquiryListResult {
  rows: InquiryListRow[];
  total: number;
  page: number;
  pageCount: number;
  error: string | null;
}

const INQUIRY_LIST_COLUMNS =
  "id,reference_code,status,source,room_label,check_in,check_out,guest_name,created_at";

const INQUIRY_DETAIL_COLUMNS =
  "id,reference_code,status,source,room_id,room_label,check_in,check_out,guests,guest_name,contact_phone,contact_email,language,nationality_group,arrival_time,notes,consent_at,consent_version,quoted_amount,quoted_currency,assigned_to,created_by,created_at,updated_at";

export async function fetchInquiryList(
  supabase: SupabaseClient,
  filters: InquiryFilters,
): Promise<InquiryListResult> {
  const from = (filters.page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("inquiries")
    .select(INQUIRY_LIST_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (filters.statuses.length > 0) {
    query = query.in("status", filters.statuses);
  }
  if (filters.sources.length > 0) {
    query = query.in("source", filters.sources);
  }
  if (filters.checkInFrom) query = query.gte("check_in", filters.checkInFrom);
  if (filters.checkInTo) query = query.lte("check_in", filters.checkInTo);
  if (filters.createdFrom) query = query.gte("created_at", filters.createdFrom);
  if (filters.createdTo) query = query.lte("created_at", filters.createdTo);

  if (filters.search) {
    // sanitizeSearch already strips dangerous chars; we do NOT use ilike
    // because PostgREST ilike sends the pattern as-is. We use a plain
    // substring match via ilike but only after sanitisation.
    // Trigram GIN indexes for these 4 columns are defined in migration
    // 20261203000100_postgres_indexes_and_rls_perf.sql (verify applied in prod).
    const s = `%${filters.search}%`;
    query = query.or(
      `reference_code.ilike.${s},guest_name.ilike.${s},contact_phone.ilike.${s},contact_email.ilike.${s}`,
    );
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    return { rows: [], total: 0, page: 1, pageCount: 1, error: error.message };
  }

  const total = count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const clampedPage = Math.min(filters.page, pageCount);

  return {
    rows: (data ?? []) as InquiryListRow[],
    total,
    page: clampedPage,
    pageCount,
    error: null,
  };
}

export async function fetchInquiryById(
  supabase: SupabaseClient,
  id: string,
): Promise<InquiryRow | null> {
  const { data, error } = await supabase
    .from("inquiries")
    .select(INQUIRY_DETAIL_COLUMNS)
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return data as InquiryRow;
}

export async function fetchNotes(supabase: SupabaseClient, inquiryId: string): Promise<NoteRow[]> {
  const { data } = await supabase
    .from("inquiry_notes")
    .select("id,inquiry_id,author_id,body,created_at")
    .eq("inquiry_id", inquiryId)
    .order("created_at", { ascending: false });
  return (data ?? []) as NoteRow[];
}

export async function fetchHistory(
  supabase: SupabaseClient,
  inquiryId: string,
): Promise<HistoryRow[]> {
  const { data } = await supabase
    .from("inquiry_status_history")
    .select("id,inquiry_id,from_status,to_status,changed_by,changed_at")
    .eq("inquiry_id", inquiryId)
    .order("changed_at", { ascending: false });
  return (data ?? []) as HistoryRow[];
}

export async function fetchBookableRooms(supabase: SupabaseClient): Promise<RoomRow[]> {
  const { data } = await supabase
    .from("rooms")
    .select("id,name_en,name_ar,is_bookable,sort_order")
    .eq("is_bookable", true)
    .order("sort_order");
  return (data ?? []) as RoomRow[];
}

/** Overview counts — head-only queries (no row data returned). */
export async function fetchOverviewCounts(supabase: SupabaseClient) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const [newRes, contactedRes, arrivalsRes, last7Res] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "contacted"),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("check_in", today)
      .not("status", "in", '("cancelled","no_show")'),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo),
  ]);

  return {
    newCount: newRes.count ?? 0,
    contactedCount: contactedRes.count ?? 0,
    todayArrivals: arrivalsRes.count ?? 0,
    last7Days: last7Res.count ?? 0,
  };
}

export { MANUAL_SOURCES };
