import { arEG, enUS } from "date-fns/locale";
import type { Locale } from "@/i18n/config";

export function getDateLocale(locale: Locale) {
  return locale === "ar" ? arEG : enUS;
}
