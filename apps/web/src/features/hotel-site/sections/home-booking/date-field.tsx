import { lazy, Suspense, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { getIntlLocale, type Locale } from "@/i18n/config";
import { parseIsoDate } from "@/lib/booking-dates";

const LazyBookingCalendar = lazy(() => import("../../components/booking-calendar"));

export const HOME_BOOKING_FIELD_CLASS =
  "flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-3 py-2.5 text-start transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function DateField({
  id,
  label,
  value,
  placeholder,
  minDate,
  onChange,
  locale,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  minDate: Date;
  onChange: (value: string) => void;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseIsoDate(value) : undefined;
  const display = selected
    ? new Intl.DateTimeFormat(getIntlLocale(locale), {
        dateStyle: "medium",
      }).format(selected)
    : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" id={id} className={HOME_BOOKING_FIELD_CLASS} aria-expanded={open}>
          <CalendarDays className="size-4 shrink-0 self-start text-brand-gold" aria-hidden="true" />
          <span className="flex min-w-0 flex-col">
            <b className="truncate text-sm font-semibold leading-tight">{label}</b>
            <small className="mt-0.5 truncate text-xs text-muted-foreground">{display}</small>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={10}
        collisionPadding={12}
        className="w-auto overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-lift"
      >
        {open && (
          <Suspense fallback={<Skeleton className="h-[310px] w-[280px] rounded-2xl" />}>
            <LazyBookingCalendar
              selected={selected}
              minDate={minDate}
              locale={locale}
              onSelectDate={(isoDate) => {
                onChange(isoDate);
                setOpen(false);
              }}
            />
          </Suspense>
        )}
      </PopoverContent>
    </Popover>
  );
}
