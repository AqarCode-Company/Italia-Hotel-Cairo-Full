"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useLocale } from "@/components/locale-provider";
import { interpolate } from "@/i18n";
import { formatTimestamp } from "@/lib/dates";
import { cn } from "@/lib/utils";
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

/** Remove high-sensitivity PII fields from audit display. */
function scrubPii(data: Record<string, unknown>): Record<string, unknown> {
  const PII = new Set(["contact_phone", "contact_email", "guest_name"]);
  return Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, PII.has(k) ? "***" : v]),
  );
}

function ActionBadge({ action, dict }: { action: string; dict: Dict }) {
  const label =
    action === "INSERT"
      ? dict.audit.actionInsert
      : action === "DELETE"
        ? dict.audit.actionDelete
        : dict.audit.actionUpdate;

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
        action === "INSERT" &&
          "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
        action === "UPDATE" &&
          "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
        action === "DELETE" &&
          "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
      )}
    >
      {label}
    </span>
  );
}

function DataPanel({
  label,
  data,
}: {
  label: string;
  data: Record<string, unknown> | null;
}) {
  if (!data) return null;
  const scrubbed = scrubPii(data);
  return (
    <div className="flex-1 min-w-0">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <pre className="overflow-auto rounded-lg bg-muted/60 p-3 text-xs leading-5 text-foreground whitespace-pre-wrap break-all">
        {JSON.stringify(scrubbed, null, 2)}
      </pre>
    </div>
  );
}

function AuditRow({ row, dict, locale }: { row: AuditLogRow; dict: Dict; locale: "ar" | "en" }) {
  const [expanded, setExpanded] = useState(false);
  const hasData = !!(row.old_data || row.new_data);

  return (
    <>
      <tr
        className={cn(
          "border-b border-border transition-colors",
          hasData && "cursor-pointer hover:bg-muted/30",
          expanded && "bg-muted/20",
        )}
        onClick={() => hasData && setExpanded((v) => !v)}
        aria-expanded={hasData ? expanded : undefined}
      >
        {/* When */}
        <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
          {formatTimestamp(row.created_at, locale)}
        </td>
        {/* Table */}
        <td className="px-4 py-3">
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {row.table_name}
          </span>
        </td>
        {/* Action */}
        <td className="px-4 py-3">
          <ActionBadge action={row.action} dict={dict} />
        </td>
        {/* Record ID */}
        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
          <span title={row.record_id ?? undefined}>
            {row.record_id ? row.record_id.slice(0, 8) + "…" : "—"}
          </span>
        </td>
        {/* Expand toggle */}
        <td className="px-4 py-3 text-end">
          {hasData && (
            <ChevronDown
              className={cn(
                "ms-auto size-4 shrink-0 text-muted-foreground transition-transform",
                expanded && "rotate-180",
              )}
              aria-hidden="true"
            />
          )}
        </td>
      </tr>

      {/* Expanded detail */}
      {expanded && hasData && (
        <tr className="border-b border-border bg-muted/10">
          <td colSpan={5} className="px-4 py-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <DataPanel label={dict.audit.colBefore} data={row.old_data} />
              <DataPanel label={dict.audit.colAfter} data={row.new_data} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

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
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{dict.audit.filterTable}</option>
          {TABLES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>

        <select
          value={filters.action}
          onChange={(e) => navigate({ action: e.target.value })}
          aria-label={dict.audit.filterAction}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">{dict.audit.filterAction}</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {dict.audit[
                `action${a.charAt(0)}${a.slice(1).toLowerCase()}` as
                  | "actionInsert"
                  | "actionUpdate"
                  | "actionDelete"
              ]}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={filters.dateFrom ?? ""}
          onChange={(e) => navigate({ dateFrom: e.target.value || null })}
          aria-label={dict.audit.filterFrom}
          dir="ltr"
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <input
          type="date"
          value={filters.dateTo ?? ""}
          onChange={(e) => navigate({ dateTo: e.target.value || null })}
          aria-label={dict.audit.filterTo}
          dir="ltr"
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        <button
          type="button"
          onClick={() => router.push("/audit")}
          className="h-9 rounded-full border border-border bg-background px-4 text-sm font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.audit.clearFilters}
        </button>
      </div>

      {/* Total */}
      {!result.error && (
        <p className="text-sm text-muted-foreground">
          {interpolate(dict.audit.page, { n: filters.page, total: pageCount })}
          {" · "}
          {result.total} {result.total === 1 ? "entry" : "entries"}
        </p>
      )}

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
          <table className="w-full">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dict.audit.colWhen}
                </th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dict.audit.colTable}
                </th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dict.audit.colAction}
                </th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dict.audit.colRecord}
                </th>
                <th className="w-8 px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row) => (
                <AuditRow key={row.id} row={row} dict={dict} locale={locale} />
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
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {dict.audit.next}
          </button>
        </div>
      )}
    </div>
  );
}
