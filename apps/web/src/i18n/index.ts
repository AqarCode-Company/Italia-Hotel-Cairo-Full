import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import {
  fallbackLocale,
  getInitialLocale,
  namespaces,
  type Locale,
  type Namespace,
} from "./config";
import { resources } from "./resources";

export function getT(locale: Locale, namespace: Namespace) {
  return i18n.getFixedT(locale, namespace);
}

// The browser needs every namespace before its first render: text that arrives
// later makes hydration fail, and React then renders the whole page again.
if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: getInitialLocale(),
    fallbackLng: fallbackLocale,
    defaultNS: "common",
    ns: [...namespaces],
    interpolation: { escapeValue: false },
    returnNull: false,
    react: { useSuspense: false },
  });
}

export default i18n;
