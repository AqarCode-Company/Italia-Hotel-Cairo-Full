import { arEG, enUS } from "date-fns/locale";
import type { Locale } from "./config";

export function getDateLocale(locale: Locale) {
  return locale === "ar" ? arEG : enUS;
}
