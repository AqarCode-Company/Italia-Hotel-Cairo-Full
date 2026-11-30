import type { Room } from "@/data/rooms";
import { getPublishedRooms } from "@/lib/published";
import { getPageSeo } from "./seo";
import { hotelPaths, type HotelPageKey } from "./site-routes";

export { hotelPaths, type HotelPageKey } from "./site-routes";

export function findPublishedRoom(slug: string): Room | undefined {
  return getPublishedRooms().find((room) => room.id === slug);
}

export function roomPath(room: Room): string {
  return `/rooms/${room.id}`;
}

function pageHead(title: string, description: string, canonicalPath: string) {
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
      { rel: "canonical", href: canonicalPath },
      { rel: "alternate", hrefLang: "ar", href: `${canonicalPath}?lang=ar` },
      { rel: "alternate", hrefLang: "en", href: `${canonicalPath}?lang=en` },
      { rel: "alternate", hrefLang: "x-default", href: `${canonicalPath}?lang=ar` },
    ],
  };
}

export function hotelPageHead(page: HotelPageKey) {
  const seo = getPageSeo(page, "ar");
  return pageHead(seo.title, seo.description, seo.canonicalPath);
}

export function roomPageHead(slug: string) {
  const room = findPublishedRoom(slug);
  if (!room) return null;
  const seo = getPageSeo(roomPath(room), "ar");
  return pageHead(seo.title, seo.description, seo.canonicalPath);
}
