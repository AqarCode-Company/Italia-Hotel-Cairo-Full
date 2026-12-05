import { hotel } from "@/data/hotel";
import { getT } from "@/i18n";
import type { Locale } from "@/i18n/config";

/** Private auth screens: specific title, no indexing, no social previews. */
export function authPageHead(locale: Locale) {
  const t = getT(locale, "auth");
  return {
    meta: [
      { title: `${t("meta.title")} | ${hotel.name}` },
      { name: "description", content: t("meta.description") },
      { name: "robots", content: "noindex, nofollow" },
    ],
  };
}
