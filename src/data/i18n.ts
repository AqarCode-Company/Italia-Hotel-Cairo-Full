import en from "@/data/i18n/en.json";
import ar from "@/data/i18n/ar.json";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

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
