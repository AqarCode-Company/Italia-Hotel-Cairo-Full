import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";
import type { Locale } from "@/data/types";

export function getMessages(locale: Locale) {
  return locale === "ar" ? ar : en;
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
    },
    lng: "ar",
    fallbackLng: "ar",
    interpolation: { escapeValue: false },
  });
}

export default i18n;
