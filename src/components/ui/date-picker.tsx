import { useState } from "react";
import { format, parseISO } from "date-fns";
import { arEG, enUS } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Locale } from "@/data/types";

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  locale: Locale;
  placeholder: string;
  disabled?: Matcher | Matcher[] | undefined;
  invalid?: boolean;
}

function selectedDate(value: string): Date | undefined {
  if (!value) return undefined;
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function DatePicker({
  id,
  value,
  onChange,
  locale,
  placeholder,
  disabled,
  invalid = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = selectedDate(value);
  const dateLocale = locale === "ar" ? arEG : enUS;

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={invalid}
          className={cn(
            "w-full justify-start px-3 font-normal",
            !selected && "text-muted-foreground",
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">
            {selected ? format(selected, "PPP", { locale: dateLocale }) : placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? new Date()}
          onSelect={(date) => {
            onChange(date ? format(date, "yyyy-MM-dd") : "");
            setOpen(false);
          }}
          disabled={disabled ?? []}
          locale={dateLocale}
          formatters={{
            formatMonthDropdown: (date) =>
              date.toLocaleString(locale === "ar" ? "ar-EG" : "en-US", { month: "long" }),
            formatWeekdayName: (date) =>
              date.toLocaleString(locale === "ar" ? "ar-EG" : "en-US", { weekday: "narrow" }),
          }}
          dir={locale === "ar" ? "rtl" : "ltr"}
          captionLayout="dropdown"
          endMonth={new Date(new Date().getFullYear() + 5, 11)}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
