"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "./locale-provider";

export interface DatePickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  ariaLabel?: string;
  className?: string;
  size?: "sm" | "md";
  min?: string;
  max?: string;
}

function parseIsoDate(iso: string | undefined): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Reusable accessible calendar DatePicker supporting both controlled (`value` + `onChange`)
 * and uncontrolled (`name` + `defaultValue`) form usage, emitting `YYYY-MM-DD` strings.
 */
export function DatePicker({
  value,
  defaultValue = "",
  onChange,
  name,
  id,
  placeholder,
  disabled = false,
  clearable = false,
  ariaLabel,
  className,
  size = "md",
  min,
  max,
}: DatePickerProps) {
  const { locale } = useLocale();
  const intlLocale = locale === "ar" ? "ar-EG" : "en-US";
  const isRtl = locale === "ar";

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const selectedDate = useMemo(() => parseIsoDate(currentValue), [currentValue]);
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(() => selectedDate ?? new Date());
  const containerRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const commitValue = (nextValue: string) => {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    setOpen(false);
  };

  const todayIso = toIsoDate(new Date());
  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(intlLocale, {
        month: "long",
        year: "numeric",
      }).format(new Date(viewYear, viewMonth, 1)),
    [intlLocale, viewYear, viewMonth],
  );

  const weekdayLabels = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale, { weekday: "short" });
    // 2024-01-07 is a Sunday
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 7 + i)));
  }, [intlLocale]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = firstOfMonth.getDay(); // 0 = Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; inMonth: boolean }> = [];

    for (let i = 0; i < startOffset; i++) {
      const d = new Date(viewYear, viewMonth, 1 - (startOffset - i));
      cells.push({ iso: toIsoDate(d), day: d.getDate(), inMonth: false });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({ iso: toIsoDate(d), day, inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const last = cells[cells.length - 1];
      const parsed = parseIsoDate(last.iso)!;
      const next = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + 1);
      cells.push({ iso: toIsoDate(next), day: next.getDate(), inMonth: false });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const displayValue = selectedDate
    ? new Intl.DateTimeFormat(intlLocale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(selectedDate)
    : placeholder ?? (locale === "ar" ? "اختر التاريخ" : "Select date");

  const isOutOfBounds = (iso: string) => {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return false;
  };

  return (
    <div ref={containerRef} className="relative">
      {name && <input type="hidden" name={name} value={currentValue} />}

      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls={dialogId}
          aria-label={ariaLabel}
          disabled={disabled}
          onClick={() => {
            if (disabled) return;
            if (!open) setViewDate(selectedDate ?? new Date());
            setOpen((prev) => !prev);
          }}
          className={cn(
            "flex w-full items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 text-start text-sm text-foreground transition-colors",
            "hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            size === "sm" ? "h-9" : "h-10",
            !selectedDate && "text-muted-foreground",
            clearable && currentValue && "pe-8",
            className,
          )}
        >
          <span className="truncate">{displayValue}</span>
          <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>

        {clearable && currentValue && !disabled && (
          <button
            type="button"
            aria-label={locale === "ar" ? "مسح التاريخ" : "Clear date"}
            onClick={(e) => {
              e.stopPropagation();
              commitValue("");
            }}
            className="absolute end-8 flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div
          id={dialogId}
          role="dialog"
          aria-label={ariaLabel ?? (locale === "ar" ? "التقويم" : "Calendar")}
          className="absolute start-0 z-50 mt-1.5 w-72 rounded-xl border border-border bg-card p-3 shadow-lift"
        >
          {/* Month navigation */}
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label={locale === "ar" ? "الشهر السابق" : "Previous month"}
              onClick={() => setViewDate(new Date(viewYear, viewMonth - 1, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {isRtl ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
            <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
            <button
              type="button"
              aria-label={locale === "ar" ? "الشهر التالي" : "Next month"}
              onClick={() => setViewDate(new Date(viewYear, viewMonth + 1, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {isRtl ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          </div>

          {/* Weekday headers */}
          <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground">
            {weekdayLabels.map((wd, i) => (
              <div key={i} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {calendarDays.map((cell) => {
              const isSelected = cell.iso === currentValue;
              const isToday = cell.iso === todayIso;
              const isDisabled = isOutOfBounds(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => commitValue(cell.iso)}
                  className={cn(
                    "flex h-8 w-full items-center justify-center rounded-lg text-xs transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    !cell.inMonth && "text-muted-foreground/50",
                    cell.inMonth && !isSelected && "text-foreground hover:bg-muted",
                    isToday && !isSelected && "border border-primary/50 font-semibold text-primary",
                    isSelected && "bg-primary font-semibold text-primary-foreground",
                    isDisabled && "cursor-not-allowed opacity-35",
                  )}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer actions */}
          <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-xs">
            <button
              type="button"
              disabled={isOutOfBounds(todayIso)}
              onClick={() => {
                setViewDate(new Date());
                commitValue(todayIso);
              }}
              className="font-medium text-primary hover:underline disabled:opacity-40"
            >
              {locale === "ar" ? "اليوم" : "Today"}
            </button>
            {clearable && currentValue && (
              <button
                type="button"
                onClick={() => commitValue("")}
                className="font-medium text-muted-foreground hover:text-foreground"
              >
                {locale === "ar" ? "مسح" : "Clear"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
