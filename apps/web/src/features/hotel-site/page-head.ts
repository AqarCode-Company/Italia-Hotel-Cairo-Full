import type { PublishedRoom, Room } from "@/data/rooms";
import { defaultLocale, isLocale, localeFromSearch, type Locale } from "@/i18n/config";
import { getPublishedRooms } from "@/lib/published";
import { getPageSeo } from "./seo";
import { hotelPaths, type HotelPageKey } from "./site-routes";

export { hotelPaths, type HotelPageKey } from "./site-routes";

export function findPublishedRoom(slug: string): PublishedRoom | undefined {
  return getPublishedRooms().find((room) => room.id === slug);
}

export function roomPath(room: Room): string {
  return `/rooms/${room.id}`;
}

/** Resolve the visitor locale from a route head match without requiring validateSearch. */
export function localeFromHeadContext(ctx: {
  match: { search?: unknown; searchStr?: string };
}): Locale {
  const search = ctx.match.search as { lang?: unknown } | undefined;
  if (isLocale(search?.lang)) return search.lang;
  return localeFromSearch(ctx.match.searchStr);
}

function pageHead(title: string, description: string, canonicalPath: string, noindex: boolean) {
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
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: [
      { rel: "canonical", href: canonicalPath },
      { rel: "alternate", hrefLang: "ar", href: `${canonicalPath}?lang=ar` },
      { rel: "alternate", hrefLang: "en", href: `${canonicalPath}?lang=en` },
      { rel: "alternate", hrefLang: "x-default", href: `${canonicalPath}?lang=ar` },
    ],
  };
}

export function hotelPageHead(page: HotelPageKey, locale: Locale = defaultLocale) {
  const seo = getPageSeo(page, locale);
  return pageHead(seo.title, seo.description, seo.canonicalPath, seo.noindex);
}

export function roomPageHead(slug: string, locale: Locale = defaultLocale) {
  const room = findPublishedRoom(slug);
  if (!room) return null;
  const seo = getPageSeo(roomPath(room), locale);
  return pageHead(seo.title, seo.description, seo.canonicalPath, seo.noindex);
}
