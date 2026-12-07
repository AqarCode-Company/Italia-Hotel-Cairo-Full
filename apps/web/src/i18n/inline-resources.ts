import enCommon from "./en/common.json";
import enNav from "./en/nav.json";
import enMeta from "./en/meta.json";
import enTheme from "./en/theme.json";
import enFooter from "./en/footer.json";
import enHero from "./en/hero.json";
import enHome from "./en/home.json";
import enHotel from "./en/hotel.json";
import enBooking from "./en/booking.json";
import enAuth from "./en/auth.json";
import enAccount from "./en/account.json";
import enReviews from "./en/reviews.json";
import enGallery from "./en/gallery.json";

import arCommon from "./ar/common.json";
import arNav from "./ar/nav.json";
import arMeta from "./ar/meta.json";
import arTheme from "./ar/theme.json";
import arFooter from "./ar/footer.json";
import arHero from "./ar/hero.json";
import arHome from "./ar/home.json";
import arHotel from "./ar/hotel.json";
import arBooking from "./ar/booking.json";
import arAuth from "./ar/auth.json";
import arAccount from "./ar/account.json";
import arReviews from "./ar/reviews.json";
import arGallery from "./ar/gallery.json";

export const inlineResources = {
  en: {
    common: enCommon,
    nav: enNav,
    meta: enMeta,
    theme: enTheme,
    footer: enFooter,
    hero: enHero,
    home: enHome,
    hotel: enHotel,
    booking: enBooking,
    auth: enAuth,
    account: enAccount,
    reviews: enReviews,
    gallery: enGallery,
  },
  ar: {
    common: arCommon,
    nav: arNav,
    meta: arMeta,
    theme: arTheme,
    footer: arFooter,
    hero: arHero,
    home: arHome,
    hotel: arHotel,
    booking: arBooking,
    auth: arAuth,
    account: arAccount,
    reviews: arReviews,
    gallery: arGallery,
  },
} as const;
