"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { formatDateOnly, nightsBetween, relativeTime } from "@/lib/dates";
import { useLocale } from "@/components/locale-provider";
import { interpolate } from "@/i18n";
import type { InquiryListResult } from "@/lib/inquiry-queries";
import type { InquiryFilters, InquiryStatus, InquirySource } from "@/lib/inquiry-types";
import { ALL_STATUSES } from "@/lib/inquiry-types";
import type { Dict } from "@/i18n";

interface Props {
  initialResult: InquiryListResult;
  initialFilters: InquiryFilters;
  dict: Dict;
}

function buildUrl(filters: Partial<InquiryFilters>): string {
  const params = new URLSearchParams();
  if (filters.statuses?.length) params.set("status", filters.statuses.join(","));
  if (filters.sources?.length) params.set("source", filters.sources.join(","));
  if (filters.checkInFrom) params.set("check_in_from", filters.checkInFrom);
  if (filters.checkInTo) params.set("check_in_to", filters.checkInTo);
  if (filters.createdFrom) params.set("created_from", filters.createdFrom);
  if (filters.createdTo) params.set("created_to", filters.createdTo);
  if (filters.search) params.set("q", filters.search);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const qs = params.toString();
  return `/inquiries${qs ? "?" + qs : ""}`;
}

export function InquiryListClient({ initialResult, initialFilters, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const result = initialResult;
  const filters = initialFilters;

  const navigate = useCallback(
    (patch: Partial<InquiryFilters>) => {
      router.push(buildUrl({ ...filters, ...patch, page: 1 }));
    },
    [filters, router],
  );

  const allStatuses = ALL_STATUSES;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-foreground">{dict.inquiries.pageTitle}</h1>
        <Link
          href="/inquiries/new"
          className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-gold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          + {dict.inquiries.newInquiry}
        </Link>
      </div>

      {/* Default filter notice */}
      {filters.statuses.length === 1 && filters.statuses[0] === "new" &&
        !filters.search && !filters.sources.length && (
          <p className="text-xs text-muted-foreground">{dict.inquiries.defaultFilter}</p>
        )}

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-3">
        {/* Status pills */}
        <div className="flex flex-wrap gap-1.5">
          {allStatuses.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                const next = filters.statuses.includes(s as InquiryStatus)
                  ? filters.statuses.filter((x) => x !== s)
                  : [...filters.statuses, s as InquiryStatus];
                navigate({ statuses: next.length ? next : [] });
              }}
              className={cn(
                "h-7 rounded-full border px-3 text-xs font-medium transition-colors",
                filters.statuses.includes(s as InquiryStatus)
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:bg-muted",
              )}
            >
              {dict.status[s as InquiryStatus]}
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          type="search"
          defaultValue={filters.search}
          placeholder={dict.inquiries.filterSearchPlaceholder}
          aria-label={dict.inquiries.filterSearch}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              navigate({ search: (e.currentTarget as HTMLInputElement).value });
            }
          }}
          className="h-8 min-w-[14rem] flex-1 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {/* Show all */}
        <button
          type="button"
          onClick={() => router.push("/inquiries")}
          className="h-8 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted-foreground hover:bg-muted"
        >
          {dict.inquiries.showAll}
        </button>
      </div>

      {/* Total */}
      <p className="text-sm text-muted-foreground">
        {interpolate(dict.inquiries.total, { count: result.total })}
      </p>

      {/* Error */}
      {result.error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {dict.inquiries.loadError}
        </div>
      )}

      {/* Empty */}
      {!result.error && result.rows.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          <p>{dict.inquiries.noResults}</p>
          <p className="mt-1">{dict.inquiries.noResultsHint}</p>
        </div>
      )}

      {/* Desktop table */}
      {result.rows.length > 0 && (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colRef}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colGuest}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colDates}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colRoom}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colSource}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colStatus}</th>
                  <th className="px-4 py-3 text-start">{dict.inquiries.colCreated}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {result.rows.map((row) => {
                  const nights =
                    row.check_in && row.check_out
                      ? nightsBetween(row.check_in, row.check_out)
                      : null;
                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/inquiries/${row.id}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {row.reference_code}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium">{row.guest_name}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {row.check_in ? (
                          <>
                            {formatDateOnly(row.check_in, locale)}
                            {" → "}
                            {formatDateOnly(row.check_out, locale)}
                            {nights !== null && (
                              <span className="ms-1">
                                ({interpolate(dict.inquiries.nights, { n: nights })})
                              </span>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {row.room_label ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {dict.source[row.source as InquirySource] ?? row.source}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status as InquiryStatus} />
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <span title={row.created_at}>{relativeTime(row.created_at, locale)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {result.rows.map((row) => {
              const nights =
                row.check_in && row.check_out
                  ? nightsBetween(row.check_in, row.check_out)
                  : null;
              return (
                <Link
                  key={row.id}
                  href={`/inquiries/${row.id}`}
                  className="block rounded-xl border border-border bg-card p-4 shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      {row.reference_code}
                    </span>
                    <StatusBadge status={row.status as InquiryStatus} />
                  </div>
                  <p className="mt-1.5 font-medium text-foreground">{row.guest_name}</p>
                  {row.check_in && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDateOnly(row.check_in, locale)}
                      {" → "}
                      {formatDateOnly(row.check_out, locale)}
                      {nights !== null && ` (${interpolate(dict.inquiries.nights, { n: nights })})`}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {dict.source[row.source as InquirySource] ?? row.source}
                    {row.room_label ? ` · ${row.room_label}` : ""}
                  </p>
                </Link>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {result.pageCount > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => router.push(buildUrl({ ...filters, page: filters.page - 1 }))}
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40"
          >
            {dict.inquiries.prev}
          </button>
          <span className="text-sm text-muted-foreground">
            {interpolate(dict.inquiries.page, { n: result.page, total: result.pageCount })}
          </span>
          <button
            type="button"
            disabled={result.page >= result.pageCount}
            onClick={() => router.push(buildUrl({ ...filters, page: filters.page + 1 }))}
            className="h-9 rounded-full border border-border px-4 text-sm font-medium disabled:opacity-40"
          >
            {dict.inquiries.next}
          </button>
        </div>
      )}
    </div>
  );
}
