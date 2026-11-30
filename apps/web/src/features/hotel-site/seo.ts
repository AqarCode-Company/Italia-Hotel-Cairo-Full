import { getMessages } from "@/i18n";
import { hotel } from "@/data/hotel";
import type { Locale } from "@/data/types";
import { getPublishedRooms } from "@/lib/published";
import { hotelPaths, siteRouteForPath, siteRoutes, type HotelPageKey } from "./site-routes";

type PageSeo = { title: string; description: string; canonicalPath: string };

/** Resolve server-head page keys and client pathname metadata from one source. */
export function getPageSeo(pageOrPath: string, locale: Locale): PageSeo {
  const copy = getMessages(locale);
  const ar = getMessages("ar");
  const pageKey = siteRoutes.find((route) => route.id === pageOrPath)?.id;

  // Route head() currently reaches the server with a page key and Arabic copy.
  if (pageKey) {
    const title =
      pageKey === "home" ? ar.meta.title : `${ar.sections[pageKey].title} | ${hotel.name}`;
    const description =
      pageKey === "home"
        ? ar.meta.description
        : `${ar.sections[pageKey].subtitle} ${ar.meta.description}`;
    return { title, description, canonicalPath: hotelPaths[pageKey] };
  }

  const slug = pageOrPath.startsWith("/rooms/") ? pageOrPath.slice("/rooms/".length) : null;
  const room = slug ? getPublishedRooms().find((item) => item.id === slug) : undefined;
  if (room) {
    return {
      title: `${room.name[locale]} | ${hotel.name}`,
      description: `${copy.pages.rooms.description} ${room.name[locale]}.`,
      canonicalPath: `/rooms/${room.id}`,
    };
  }

  const page = (siteRouteForPath(pageOrPath)?.id ?? "home") as HotelPageKey;
  const pages = copy.pages as unknown as Record<
    string,
    { title: string; description: string } | undefined
  >;
  const pageMeta = page === "home" ? undefined : pages[page];

  if (pageMeta) return { ...pageMeta, canonicalPath: hotelPaths[page] };

  return {
    title: page === "home" ? copy.meta.title : `${copy.sections[page].title} | ${hotel.name}`,
    description:
      page === "home"
        ? copy.meta.description
        : `${copy.sections[page].subtitle} ${copy.meta.description}`,
    canonicalPath: hotelPaths[page],
  };
}
