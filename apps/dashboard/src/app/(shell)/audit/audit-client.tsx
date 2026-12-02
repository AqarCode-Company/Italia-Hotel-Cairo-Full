"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { interpolate } from "@/i18n";
import { formatTimestamp } from "@/lib/dates";
import { AUDIT_PAGE_SIZE } from "@/lib/admin-queries";
import type { AuditLogRow, AuditFilters } from "@/lib/admin-queries";
import type { Dict } from "@/i18n";

interface Result {
  rows: AuditLogRow[];
  total: number;
  error: string | null;
}

interface Props {
  result: Result;
  filters: AuditFilters;
  dict: Dict;
}

function buildUrl(filters: Partial<AuditFilters>): string {
  const params = new URLSearchParams();
  if (filters.table) params.set("table", filters.table);
  if (filters.action) params.set("action", filters.action);
  if (filters.dateFrom) params.set("date_from", filters.dateFrom);
  if (filters.dateTo) params.set("date_to", filters.dateTo);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const qs = params.toString();
  return `/audit${qs ? "?" + qs : ""}`;
}

const TABLES = ["inquiries", "rooms", "rate_plans", "profiles"];
const ACTIONS = ["INSERT", "UPDATE", "DELETE"];

export function AuditClient({ result, filters, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const pageCount = Math.max(1, Math.ceil(result.total / AUDIT_PAGE_SIZE));

  const navigate = (patch: Partial<AuditFilters>) =>
    router.push(buildUrl({ ...filters, ...patch, page: 1 }));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-foreground">{dict.audit.pageTitle}</h1>

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-400">
        {dict.audit.personalDataNotice}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-3">
        <select
          value={filters.table}
          onChange={(e) => navigate({ table: e.target.value })}
          aria-label={dict.audit.filterTable}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{dict.audit.filterTable}</option>
          {TABLES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          value={filters.action}
          onChange={(e) => navigate({ action: e.target.value })}
          aria-label={dict.audit.filterAction}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{dict.audit.filterAction}</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {dict.audit[`action${a.charAt(0)}${a.slice(1).toLowerCase()}` as "actionInsert" | "actionUpdate" | "actionDelete"]}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.dateFrom ?? ""}
          onChange={(e) => navigate({ dateFrom: e.target.value || null })}
          aria-label={dict.audit.filterFrom}
          dir="ltr"
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <input
          type="date"
          value={filters.dateTo ?? ""}
          onChange={(e) => navigate({ dateTo: e.target.value || null })}
          aria-label={dict.audit.filterTo}
          dir="ltr"
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="button"
          onClick={() => router.push("/audit")}
          className="h-8 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground hover:bg-muted"
        >
          {dict.audit.clearFilters}
        </button>
      </div>

      {result.error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {dict.audit.loadError}
        </div>
      )}

      {!result.error && result.rows.length === 0 && (
        <p className="text-sm text-muted-foreground">{dict.audit.noEntries}</p>
      )}

      {result.rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-start">{dict.audit.colWhen}</th>
                <th className="px-3 py-2 text-start">{dict.audit.colTable}</th>
                <th className="px-3 py-2 text-start">{dict.audit.colAction}</th>
                <th className="px-3 py-2 text-start">{dict.audit.colRecord}</th>
                <th className="px-3 py-2 text-start">{dict.audit.colBefore}</th>
                <th className="px-3 py-2 text-start">{dict.audit.colAfter}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.rows.map((row) => (
                <tr key={row.id} className="hover:bg-muted/30 align-top">
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {formatTimestamp(row.created_at, locale)}
                  </td>
                  <td className="px-3 py-2 font-mono">{row.table_name}</td>
                  <td className="px-3 py-2">
                    <span className={
                      row.action === "INSERT"
                        ? "text-green-700 dark:text-green-400"
                        : row.action === "DELETE"
                          ? "text-destructive"
                          : "text-foreground"
                    }>
                      {row.action === "INSERT"
                        ? dict.audit.actionInsert
                        : row.action === "DELETE"
                          ? dict.audit.actionDelete
                          : dict.audit.actionUpdate}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-mono text-muted-foreground">
                    {row.record_id ? row.record_id.slice(0, 8) + "…" : "—"}
                  </td>
                  <td className="max-w-[12rem] px-3 py-2">
                    {row.old_data ? (
                      <pre className="max-h-20 overflow-auto whitespace-pre-wrap break-all text-muted-foreground">
                        {JSON.stringify(scrubPii(row.old_data), null, 1)}
                      </pre>
                    ) : "—"}
                  </td>
                  <td className="max-w-[12rem] px-3 py-2">
                    {row.new_data ? (
                      <pre className="max-h-20 overflow-auto whitespace-pre-wrap break-all text-foreground">
                        {JSON.stringify(scrubPii(row.new_data), null, 1)}
                      </pre>
                    ) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => router.push(buildUrl({ ...filters, page: filters.page - 1 }))}
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40"
          >
            {dict.audit.prev}
          </button>
          <span className="text-sm text-muted-foreground">
            {interpolate(dict.audit.page, { n: filters.page, total: pageCount })}
          </span>
          <button
            type="button"
            disabled={filters.page >= pageCount}
            onClick={() => router.push(buildUrl({ ...filters, page: filters.page + 1 }))}
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40"
          >
            {dict.audit.next}
          </button>
        </div>
      )}
    </div>
  );
}

/** Remove high-sensitivity PII fields from audit display to avoid accidental exposure. */
function scrubPii(data: Record<string, unknown>): Record<string, unknown> {
  const PII = new Set(["contact_phone", "contact_email", "guest_name"]);
  return Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, PII.has(k) ? "***" : v]),
  );
}
