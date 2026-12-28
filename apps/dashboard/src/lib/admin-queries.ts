/**
 * Query helpers for admin pages: rooms, rate plans, audit log.
 * All reads use the caller's session client (RLS enforced).
 * The admin client is used ONLY in server actions for Auth Admin operations.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { WifiInput } from "./wifi";

export interface RoomAdminRow {
  id: string;
  name_en: string | null;
  name_ar: string | null;
  category: string | null;
  status: string;
  is_bookable: boolean;
  availability: string;
  rate_plan_id: string | null;
  sort_order: number;
  image_urls: string[];
  updated_at: string;
}

export interface RatePlanRow {
  id: string;
  guests: number;
  price_egp: number | null;
  price_usd: number | null;
  status: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: number;
  actor_id: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditFilters {
  table: string;
  action: string;
  dateFrom: string | null;
  dateTo: string | null;
  page: number;
}

export const AUDIT_PAGE_SIZE = 25;

export async function fetchRooms(supabase: SupabaseClient): Promise<RoomAdminRow[]> {
  const { data } = await supabase
    .from("rooms")
    .select("id,name_en,name_ar,category,status,is_bookable,availability,rate_plan_id,sort_order,image_urls,updated_at")
    .order("sort_order");
  return (data ?? []).map((r) => ({
    ...(r as Omit<RoomAdminRow, "image_urls" | "availability">),
    availability: (r as { availability?: string }).availability ?? "unknown",
    image_urls: Array.isArray((r as { image_urls?: unknown }).image_urls)
      ? ((r as { image_urls: string[] }).image_urls)
      : [],
  }));
}

export async function fetchRatePlans(supabase: SupabaseClient): Promise<RatePlanRow[]> {
  const { data } = await supabase
    .from("rate_plans")
    .select("id,guests,price_egp,price_usd,status,updated_at")
    .order("guests");
  return (data ?? []) as RatePlanRow[];
}

/** wifi null without failed means nothing has been saved yet. */
export async function fetchWifi(
  supabase: SupabaseClient,
): Promise<{ wifi: WifiInput | null; failed: boolean }> {
  const { data, error } = await supabase.from("hotel_wifi").select("ssid,password").maybeSingle();
  return { wifi: (data as WifiInput | null) ?? null, failed: Boolean(error) };
}

export async function fetchAuditLog(
  supabase: SupabaseClient,
  filters: AuditFilters,
): Promise<{ rows: AuditLogRow[]; total: number; error: string | null }> {
  const from = (filters.page - 1) * AUDIT_PAGE_SIZE;
  const to = from + AUDIT_PAGE_SIZE - 1;

  let query = supabase
    .from("audit_log")
    .select("id,actor_id,action,table_name,record_id,old_data,new_data,created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (filters.table) query = query.eq("table_name", filters.table);
  if (filters.action) query = query.eq("action", filters.action);
  if (filters.dateFrom) query = query.gte("created_at", filters.dateFrom);
  if (filters.dateTo) query = query.lte("created_at", filters.dateTo + "T23:59:59Z");

  const { data, error, count } = await query.range(from, to);

  if (error) return { rows: [], total: 0, error: error.message };
  return { rows: (data ?? []) as AuditLogRow[], total: count ?? 0, error: null };
}

export function parseAuditFilters(
  params: Record<string, string | string[] | undefined>,
): AuditFilters {
  const getString = (k: string) => {
    const v = params[k];
    return typeof v === "string" ? v.trim() : "";
  };
  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
  const VALID_TABLES = ["inquiries", "rooms", "rate_plans", "hotel_wifi", "profiles"];
  const VALID_ACTIONS = ["INSERT", "UPDATE", "DELETE"];

  const rawTable = getString("table");
  const rawAction = getString("action");
  const rawFrom = getString("date_from");
  const rawTo = getString("date_to");
  const rawPage = parseInt(getString("page"), 10);

  return {
    table: VALID_TABLES.includes(rawTable) ? rawTable : "",
    action: VALID_ACTIONS.includes(rawAction) ? rawAction : "",
    dateFrom: ISO_DATE.test(rawFrom) ? rawFrom : null,
    dateTo: ISO_DATE.test(rawTo) ? rawTo : null,
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}
