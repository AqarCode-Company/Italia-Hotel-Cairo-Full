"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/locale-provider";
import { formatDateOnly } from "@/lib/dates";
import type { ReportData } from "@/lib/report-queries";
import type { Dict } from "@/i18n";

interface Range { from: string; to: string }

interface Props {
  data: ReportData | null;
  range: Range;
  rangeError: string | null;
  dict: Dict;
}

function BarTable({
  rows,
  labelKey,
  dict,
  labelFn,
}: {
  rows: Array<{ label: string; count: number }>;
  labelKey: string;
  dict: Dict;
  labelFn?: (label: string) => string;
}) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{dict.reports.noData}</p>;
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <table className="w-full text-sm" aria-label={labelKey}>
      <thead className="sr-only">
        <tr><th>{dict.reports.colDate}</th><th>{dict.reports.colCount}</th></tr>
      </thead>
      <tbody className="space-y-1">
        {rows.map((r) => (
          <tr key={r.label} className="flex items-center gap-3 py-1">
            <td className="w-32 shrink-0 text-xs text-muted-foreground">{labelFn ? labelFn(r.label) : r.label}</td>
            <td className="flex-1">
              <div className="flex items-center gap-2">
                <div
                  className="h-5 rounded-sm bg-primary/70"
                  style={{ width: `${Math.max(4, (r.count / max) * 100)}%` }}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold text-foreground">{r.count}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function ReportsClient({ data, range, rangeError, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [draftFrom, setDraftFrom] = useState(range.from);
  const [draftTo, setDraftTo] = useState(range.to);

  const applyRange = () => {
    const params = new URLSearchParams({ from: draftFrom, to: draftTo });
    router.push(`/reports?${params.toString()}`);
  };

  const rangeErrMsg =
    rangeError === "rangeTooLarge"
      ? dict.reports.rangeTooLarge
      : rangeError
        ? dict.reports.rangeError
        : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">{dict.reports.pageTitle}</h1>

      {/* Date range picker */}
      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
        <div>
          <label htmlFor="report-from" className="mb-1 block text-xs font-medium text-muted-foreground">
            {dict.reports.dateFrom}
          </label>
          <input
            id="report-from"
            type="date"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
            dir="ltr"
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div>
          <label htmlFor="report-to" className="mb-1 block text-xs font-medium text-muted-foreground">
            {dict.reports.dateTo}
          </label>
          <input
            id="report-to"
            type="date"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
            dir="ltr"
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <button
          type="button"
          onClick={applyRange}
          className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {dict.reports.applyRange}
        </button>
        {rangeErrMsg && <p className="text-sm text-destructive">{rangeErrMsg}</p>}
      </div>

      {data?.error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {dict.reports.loadError}
        </div>
      )}

      {data && !data.error && (
        <>
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <p className="text-sm text-muted-foreground">{dict.reports.totalInquiries}</p>
              <p className="mt-1 text-3xl font-bold text-foreground">{data.totalInquiries}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
              <p className="text-sm text-muted-foreground">{dict.reports.totalNights}</p>
              <p className="mt-1 text-3xl font-bold text-foreground">{data.totalNights}</p>
            </div>
          </div>

          <Section title={dict.reports.sectionStatus}>
            <BarTable
              rows={data.byStatus.map((r) => ({
                label: r.status,
                count: r.count,
              }))}
              labelKey={dict.reports.sectionStatus}
              dict={dict}
              labelFn={(s) => dict.status[s as keyof typeof dict.status] ?? s}
            />
          </Section>

          <Section title={dict.reports.sectionSource}>
            <BarTable
              rows={data.bySource.map((r) => ({ label: r.source, count: r.count }))}
              labelKey={dict.reports.sectionSource}
              dict={dict}
              labelFn={(s) => dict.source[s as keyof typeof dict.source] ?? s}
            />
          </Section>

          <Section title={dict.reports.sectionNationality}>
            <BarTable
              rows={data.byNationality.map((r) => ({ label: r.group, count: r.count }))}
              labelKey={dict.reports.sectionNationality}
              dict={dict}
              labelFn={(g) =>
                g === "egyptian"
                  ? dict.inquiry.nationalityEgyptian
                  : g === "foreign"
                    ? dict.inquiry.nationalityForeign
                    : g}
            />
          </Section>

          <Section title={dict.reports.sectionNights}>
            <p className="text-2xl font-bold text-foreground">{data.totalNights}</p>
            <p className="mt-1 text-xs text-muted-foreground">{dict.reports.totalNights}</p>
          </Section>

          <Section title={dict.reports.sectionDaily}>
            {data.byDay.length === 0 ? (
              <p className="text-sm text-muted-foreground">{dict.reports.noData}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs font-semibold uppercase text-muted-foreground">
                    <tr>
                      <th className="pb-2 text-start">{dict.reports.colDate}</th>
                      <th className="pb-2 text-start">{dict.reports.colCount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.byDay.map((r) => (
                      <tr key={r.date}>
                        <td className="py-1.5 text-muted-foreground">
                          {formatDateOnly(r.date, locale)}
                        </td>
                        <td className="py-1.5 font-semibold">{r.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </>
      )}

      {!data && !rangeErrMsg && (
        <p className="text-sm text-muted-foreground">{dict.reports.noData}</p>
      )}
    </div>
  );
}
