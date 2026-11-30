import ar from "@/data/i18n/ar.json";
import { hotel } from "@/data/hotel";

export type HotelPageKey = "home" | "rooms" | "amenities" | "gallery" | "location" | "reviews" | "faq" | "contact";

export const hotelPaths: Record<HotelPageKey, string> = {
  home: "/",
  rooms: "/rooms",
  amenities: "/amenities",
  gallery: "/gallery",
  location: "/location",
  reviews: "/reviews",
  faq: "/faq",
  contact: "/contact",
};

export function hotelPageHead(page: HotelPageKey) {
  const path = hotelPaths[page];
  const title = page === "home" ? ar.meta.title : `${ar.sections[page].title} | ${hotel.name}`;
  const description = page === "home" ? ar.meta.description : `${ar.sections[page].subtitle} ${ar.meta.description}`;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      { rel: "canonical", href: path },
      { rel: "alternate", hrefLang: "ar", href: `${path}?lang=ar` },
      { rel: "alternate", hrefLang: "en", href: `${path}?lang=en` },
      { rel: "alternate", hrefLang: "x-default", href: `${path}?lang=ar` },
    ],
  };
}
