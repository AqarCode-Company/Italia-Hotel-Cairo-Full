import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { getDirection, getWeekStartsOn, type Locale } from "@/i18n/config";
import { getDateLocale } from "@/i18n/date-locale";

export default function BookingCalendar({
  selected,
  minDate,
  locale,
  onSelectDate,
}: {
  selected: Date | undefined;
  minDate: Date;
  locale: Locale;
  onSelectDate: (isoDate: string) => void;
}) {
  return (
    <Calendar
      mode="single"
      selected={selected}
      onSelect={(date) => {
        if (!date) return;
        onSelectDate(format(date, "yyyy-MM-dd"));
      }}
      defaultMonth={selected ?? minDate}
      disabled={{ before: minDate }}
      locale={getDateLocale(locale)}
      weekStartsOn={getWeekStartsOn(locale)}
      dir={getDirection(locale)}
      autoFocus
      className="bg-popover [--cell-size:2.5rem] max-[399px]:[--cell-size:2.25rem]"
    />
  );
}
