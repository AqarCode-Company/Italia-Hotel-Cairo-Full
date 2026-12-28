import { useEffect, useRef, useState } from "react";
import {
  addMonths,
  endOfMonth,
  format,
  isValid,
  parseISO,
  startOfDay,
  startOfMonth,
} from "date-fns";
import { useTranslation } from "react-i18next";
import { getDirection, getWeekStartsOn } from "@/i18n/config";
import { getDateLocale } from "@/i18n/date-locale";
import { CalendarDays } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fieldControl } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

interface DatePickerProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  locale: Locale;
  placeholder: string;
  disabled?: Matcher | Matcher[] | undefined;
  invalid?: boolean | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  /** Month to show when opening with no selected value. */
  defaultMonth?: Date | undefined;
  ariaDescribedBy?: string | undefined;
}

function selectedDate(value: string): Date | undefined {
  if (!value) return undefined;
  const date = parseISO(value);
  return isValid(date) ? date : undefined;
}

function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const sync = () => setMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return mobile;
}

export function DatePicker({
  id,
  value,
  onChange,
  locale,
  placeholder,
  disabled,
  invalid = false,
  minDate,
  maxDate,
  defaultMonth,
  ariaDescribedBy,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date | undefined>(undefined);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const isMobile = useIsMobile();
  const selected = selectedDate(value);
  const localeObject = getDateLocale(locale);
  const { t } = useTranslation("booking", { lng: locale });
  const [today, setToday] = useState<Date | undefined>(undefined);
  useEffect(() => {
    setToday(startOfDay(new Date()));
  }, []);
  const computedMin = minDate ? startOfDay(minDate) : undefined;
  const computedMax = maxDate ? startOfDay(maxDate) : undefined;
  const startMonth = startOfMonth(computedMin ?? today ?? startOfDay(new Date(2026, 0, 1)));
  // Technical calendar horizon only; never presented as a hotel booking policy.
  const endMonth = endOfMonth(computedMax ?? addMonths(startMonth, 24));
  const disabledMatchers: Matcher[] = [];
  if (computedMin) disabledMatchers.push({ before: computedMin });
  if (computedMax) disabledMatchers.push({ after: computedMax });
  if (disabled) disabledMatchers.push(...(Array.isArray(disabled) ? disabled : [disabled]));

  const label = selected ? format(selected, "PPP", { locale: localeObject }) : placeholder;

  const calendar = (picked: Date | undefined, pick: (date: Date | undefined) => void) => (
    <Calendar
      mode="single"
      selected={picked}
      onSelect={pick}
      defaultMonth={picked ?? defaultMonth ?? computedMin ?? today ?? startMonth}
      startMonth={startMonth}
      endMonth={endMonth}
      disabled={disabledMatchers}
      locale={localeObject}
      weekStartsOn={getWeekStartsOn(locale)}
      dir={getDirection(locale)}
      autoFocus
      className="bg-popover [--cell-size:2.5rem] max-[399px]:[--cell-size:2.25rem]"
    />
  );

  if (isMobile) {
    return (
      <Drawer
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setDraft(selected);
        }}
      >
        <Button
          ref={triggerRef}
          id={id}
          type="button"
          variant="outline"
          aria-labelledby={`${id}-label ${id}`}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid || undefined}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => {
            setDraft(selected);
            setOpen(true);
          }}
          className={cn(
            fieldControl,
            "h-11 justify-start gap-2 px-3 text-start font-normal hover:bg-background",
            !selected && "text-muted-foreground",
          )}
        >
          <CalendarDays className="size-4 shrink-0 opacity-70" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </Button>
        <DrawerContent className="mx-auto max-w-lg">
          <DrawerHeader className="pb-2">
            <DrawerTitle>{placeholder}</DrawerTitle>
          </DrawerHeader>
          <div className="overflow-x-auto px-2 pb-2">
            {calendar(draft, (date) => setDraft(date))}
          </div>
          <DrawerFooter className="grid grid-cols-2 gap-3 pt-2">
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                {t("cancel")}
              </Button>
            </DrawerClose>
            <Button
              type="button"
              onClick={() => {
                if (draft) onChange(format(draft, "yyyy-MM-dd"));
                setOpen(false);
              }}
            >
              {t("done")}
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          id={id}
          type="button"
          variant="outline"
          aria-labelledby={`${id}-label ${id}`}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid || undefined}
          aria-expanded={open}
          className={cn(
            fieldControl,
            "h-11 justify-start gap-2 px-3 text-start font-normal hover:bg-background",
            !selected && "text-muted-foreground",
          )}
        >
          <CalendarDays className="size-4 shrink-0 opacity-70" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={8}
        collisionPadding={16}
        avoidCollisions
        className="z-50 w-auto overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-lift"
      >
        {calendar(selected, (date) => {
          if (!date) return;
          onChange(format(date, "yyyy-MM-dd"));
          setOpen(false);
          triggerRef.current?.focus();
        })}
      </PopoverContent>
    </Popover>
  );
}
