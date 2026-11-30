import ar from "@/data/i18n/ar.json";
import en from "@/data/i18n/en.json";
import { hotel } from "@/data/hotel";
import type { Room } from "@/data/rooms";
import type { Locale } from "@/data/types";
import { getPublishedRooms } from "@/lib/hotel-content";

export type HotelPageKey =
  "home" | "rooms" | "amenities" | "gallery" | "location" | "reviews" | "faq" | "contact";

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
  const description =
    page === "home" ? ar.meta.description : `${ar.sections[page].subtitle} ${ar.meta.description}`;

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

export function findPublishedRoom(slug: string): Room | undefined {
  return getPublishedRooms().find((room) => room.id === slug);
}

export function roomPath(room: Room): string {
  return `/rooms/${room.id}`;
}

export function roomPageHead(slug: string) {
  const room = findPublishedRoom(slug);
  if (!room) return null;
  const path = roomPath(room);
  const title = `${room.name.ar} | ${hotel.name}`;
  const description = `${ar.pages.rooms.description} ${room.name.ar}.`;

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

/** Copy used by the client-side head synchroniser, including room detail URLs. */
export function seoCopyForPath(pathname: string, locale: Locale) {
  const copy = locale === "ar" ? ar : en;
  const slug = pathname.startsWith("/rooms/") ? pathname.slice("/rooms/".length) : null;
  const room = slug ? findPublishedRoom(slug) : undefined;

  if (room) {
    const title = `${room.name[locale]} | ${hotel.name}`;
    return {
      title,
      description: `${copy.pages.rooms.description} ${room.name[locale]}.`,
      canonicalPath: roomPath(room),
    };
  }

  const entry = Object.entries(hotelPaths).find(([, path]) => path === pathname);
  const page = (entry?.[0] ?? "home") as HotelPageKey;
  const pages = copy.pages as unknown as Record<
    string,
    { title: string; description: string } | undefined
  >;
  const pageMeta = page === "home" ? undefined : pages[page];

  if (pageMeta) {
    return {
      title: pageMeta.title,
      description: pageMeta.description,
      canonicalPath: hotelPaths[page],
    };
  }

  return {
    title: page === "home" ? copy.meta.title : `${copy.sections[page].title} | ${hotel.name}`,
    description:
      page === "home"
        ? copy.meta.description
        : `${copy.sections[page].subtitle} ${copy.meta.description}`,
    canonicalPath: hotelPaths[page],
  };
}
