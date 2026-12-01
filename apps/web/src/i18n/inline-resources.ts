import enCommon from "./en/common.json";
import enNav from "./en/nav.json";
import enMeta from "./en/meta.json";
import enTheme from "./en/theme.json";
import enFooter from "./en/footer.json";
import enHero from "./en/hero.json";
import enHome from "./en/home.json";

import arCommon from "./ar/common.json";
import arNav from "./ar/nav.json";
import arMeta from "./ar/meta.json";
import arTheme from "./ar/theme.json";
import arFooter from "./ar/footer.json";
import arHero from "./ar/hero.json";
import arHome from "./ar/home.json";

export const inlineResources = {
  en: {
    common: enCommon,
    nav: enNav,
    meta: enMeta,
    theme: enTheme,
    footer: enFooter,
    hero: enHero,
    home: enHome,
  },
  ar: {
    common: arCommon,
    nav: arNav,
    meta: arMeta,
    theme: arTheme,
    footer: arFooter,
    hero: arHero,
    home: arHome,
  },
} as const;
