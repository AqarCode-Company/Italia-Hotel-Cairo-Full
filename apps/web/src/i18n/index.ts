import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { defaultLocale, fallbackLocale, namespaces } from "./config";
import { resources } from "./resources";
import type { Locale, Namespace } from "./config";

export function getT(locale: Locale, namespace: Namespace) {
  return i18n.getFixedT(locale, namespace);
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: defaultLocale,
    fallbackLng: fallbackLocale,
    defaultNS: "common",
    ns: [...namespaces],
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export default i18n;
