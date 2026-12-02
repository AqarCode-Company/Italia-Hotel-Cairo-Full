"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { interpolate } from "@/i18n";
import type { Dict } from "@/i18n";

interface Counts {
  newCount: number;
  contactedCount: number;
  todayArrivals: number;
  last7Days: number;
}

interface Props {
  fullName: string;
  counts: Counts;
  dict: Dict;
}

function CountCard({
  label,
  count,
  linkLabel,
  href,
}: {
  label: string;
  count: number;
  linkLabel: string;
  href: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-4xl font-bold text-foreground">{count}</p>
      <Link
        href={href}
        className="mt-3 inline-flex text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {linkLabel} →
      </Link>
    </div>
  );
}

export function OverviewClient({ fullName, counts, dict: _dict }: Props) {
  const { dict } = useLocale();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {interpolate(dict.overview.greeting, { name: fullName || "…" })}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{dict.overview.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <CountCard
          label={dict.overviewCounts.new}
          count={counts.newCount}
          linkLabel={dict.overviewCounts.viewNew}
          href="/inquiries?status=new"
        />
        <CountCard
          label={dict.overviewCounts.contacted}
          count={counts.contactedCount}
          linkLabel={dict.overviewCounts.viewContacted}
          href="/inquiries?status=contacted"
        />
        <CountCard
          label={dict.overviewCounts.todayArrivals}
          count={counts.todayArrivals}
          linkLabel={dict.overviewCounts.viewTodayArrivals}
          href="/inquiries?status=new,contacted,confirmed"
        />
        <CountCard
          label={dict.overviewCounts.last7Days}
          count={counts.last7Days}
          linkLabel={dict.overviewCounts.viewLast7Days}
          href="/inquiries"
        />
      </div>
    </div>
  );
}
