import i18n, { type BackendModule } from "i18next";
import { initReactI18next } from "react-i18next";
import {
  fallbackLocale,
  getInitialLocale,
  namespaces,
  type Locale,
  type Namespace,
} from "./config";
import { inlineResources } from "./inline-resources";
import { resources } from "./resources";

type JsonLoader = () => Promise<{ default: Record<string, unknown> }>;

const DEFERRED_LOADERS: Record<Locale, Partial<Record<Namespace, JsonLoader>>> = {
  en: {
    rooms: () => import("./en/rooms.json"),
    room: () => import("./en/room.json"),
    amenities: () => import("./en/amenities.json"),
    gallery: () => import("./en/gallery.json"),
    location: () => import("./en/location.json"),
    reviews: () => import("./en/reviews.json"),
    faq: () => import("./en/faq.json"),
    booking: () => import("./en/booking.json"),
    contact: () => import("./en/contact.json"),
    notfound: () => import("./en/notfound.json"),
    a11y: () => import("./en/a11y.json"),
    hotel: () => import("./en/hotel.json"),
    policies: () => import("./en/policies.json"),
    legal: () => import("./en/legal.json"),
  },
  ar: {
    rooms: () => import("./ar/rooms.json"),
    room: () => import("./ar/room.json"),
    amenities: () => import("./ar/amenities.json"),
    gallery: () => import("./ar/gallery.json"),
    location: () => import("./ar/location.json"),
    reviews: () => import("./ar/reviews.json"),
    faq: () => import("./ar/faq.json"),
    booking: () => import("./ar/booking.json"),
    contact: () => import("./ar/contact.json"),
    notfound: () => import("./ar/notfound.json"),
    a11y: () => import("./ar/a11y.json"),
    hotel: () => import("./ar/hotel.json"),
    policies: () => import("./ar/policies.json"),
    legal: () => import("./ar/legal.json"),
  },
};

const lazyBackend: BackendModule = {
  type: "backend",
  init() {},
  read(language, namespace, callback) {
    const lang = (language === "en" ? "en" : "ar") as Locale;
    const ns = namespace as Namespace;
    const inline = (inlineResources[lang] as Record<string, Record<string, unknown>>)[ns];
    if (inline) {
      callback(null, inline);
      return;
    }
    const loader = DEFERRED_LOADERS[lang]?.[ns];
    if (!loader) {
      callback(null, {});
      return;
    }
    loader()
      .then((mod) => {
        i18n.addResourceBundle(lang, ns, mod.default, true, true);
        callback(null, mod.default);
      })
      .catch((error: unknown) => {
        callback(error instanceof Error ? error : new Error(String(error)), null);
      });
  },
};

export function getT(locale: Locale, namespace: Namespace) {
  return i18n.getFixedT(locale, namespace);
}

if (!i18n.isInitialized) {
  if (import.meta.env.SSR || import.meta.env.MODE === "test") {
    void i18n.use(initReactI18next).init({
      resources,
      lng: getInitialLocale(),
      fallbackLng: fallbackLocale,
      defaultNS: "common",
      ns: [...namespaces],
      interpolation: { escapeValue: false },
      returnNull: false,
    });
  } else {
    void i18n
      .use(lazyBackend)
      .use(initReactI18next)
      .init({
        resources: inlineResources,
        partialBundledLanguages: true,
        lng: getInitialLocale(),
        fallbackLng: fallbackLocale,
        defaultNS: "common",
        ns: Object.keys(inlineResources.en),
        interpolation: { escapeValue: false },
        returnNull: false,
        react: { useSuspense: false },
      });
  }
}

export default i18n;
