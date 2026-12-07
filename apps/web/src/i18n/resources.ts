import enCommon from "./en/common.json";
import enNav from "./en/nav.json";
import enMeta from "./en/meta.json";
import enTheme from "./en/theme.json";
import enFooter from "./en/footer.json";
import enHero from "./en/hero.json";
import enHome from "./en/home.json";
import enRooms from "./en/rooms.json";
import enRoom from "./en/room.json";
import enAmenities from "./en/amenities.json";
import enGallery from "./en/gallery.json";
import enLocation from "./en/location.json";
import enReviews from "./en/reviews.json";
import enFaq from "./en/faq.json";
import enBooking from "./en/booking.json";
import enContact from "./en/contact.json";
import enAuth from "./en/auth.json";
import enAccount from "./en/account.json";
import enNotfound from "./en/notfound.json";
import enA11y from "./en/a11y.json";
import enHotel from "./en/hotel.json";
import enPolicies from "./en/policies.json";
import enLegal from "./en/legal.json";

import arCommon from "./ar/common.json";
import arNav from "./ar/nav.json";
import arMeta from "./ar/meta.json";
import arTheme from "./ar/theme.json";
import arFooter from "./ar/footer.json";
import arHero from "./ar/hero.json";
import arHome from "./ar/home.json";
import arRooms from "./ar/rooms.json";
import arRoom from "./ar/room.json";
import arAmenities from "./ar/amenities.json";
import arGallery from "./ar/gallery.json";
import arLocation from "./ar/location.json";
import arReviews from "./ar/reviews.json";
import arFaq from "./ar/faq.json";
import arBooking from "./ar/booking.json";
import arContact from "./ar/contact.json";
import arAuth from "./ar/auth.json";
import arAccount from "./ar/account.json";
import arNotfound from "./ar/notfound.json";
import arA11y from "./ar/a11y.json";
import arHotel from "./ar/hotel.json";
import arPolicies from "./ar/policies.json";
import arLegal from "./ar/legal.json";

export const resources = {
  en: {
    common: enCommon,
    nav: enNav,
    meta: enMeta,
    theme: enTheme,
    footer: enFooter,
    hero: enHero,
    home: enHome,
    rooms: enRooms,
    room: enRoom,
    amenities: enAmenities,
    gallery: enGallery,
    location: enLocation,
    reviews: enReviews,
    faq: enFaq,
    booking: enBooking,
    contact: enContact,
    auth: enAuth,
    account: enAccount,
    notfound: enNotfound,
    a11y: enA11y,
    hotel: enHotel,
    policies: enPolicies,
    legal: enLegal,
  },
  ar: {
    common: arCommon,
    nav: arNav,
    meta: arMeta,
    theme: arTheme,
    footer: arFooter,
    hero: arHero,
    home: arHome,
    rooms: arRooms,
    room: arRoom,
    amenities: arAmenities,
    gallery: arGallery,
    location: arLocation,
    reviews: arReviews,
    faq: arFaq,
    booking: arBooking,
    contact: arContact,
    auth: arAuth,
    account: arAccount,
    notfound: arNotfound,
    a11y: arA11y,
    hotel: arHotel,
    policies: arPolicies,
    legal: arLegal,
  },
} as const;
