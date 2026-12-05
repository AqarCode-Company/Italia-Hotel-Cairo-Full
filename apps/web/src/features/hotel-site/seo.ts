import { getT } from "@/i18n";
import { hotel } from "@/data/hotel";
import { policyMode, type PolicyMode } from "@/data/policies";
import type { Locale, Namespace } from "@/i18n/config";
import { getPolicyPage, getPublishedRooms } from "@/lib/published";
import { hotelPaths, siteRouteForPath, siteRoutes, type HotelPageKey } from "./site-routes";
import { ALL_CATEGORY_IDS } from "@/data/room-categories";

export type PageSeo = {
  title: string;
  description: string;
  canonicalPath: string;
  noindex: boolean;
};

const SECTION_NAMESPACE: Partial<Record<HotelPageKey, Namespace>> = {
  rooms: "rooms",
  amenities: "amenities",
  location: "location",
  reviews: "reviews",
  faq: "faq",
  booking: "booking",
  contact: "contact",
};

const PRIVATE_AUTH_PATHS = ["/login", "/signup", "/account", "/auth/callback"] as const;

function isPrivateAuthPath(path: string): boolean {
  return PRIVATE_AUTH_PATHS.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** Resolve server-head page keys and client pathname metadata from one source. */
export function getPageSeo(
  pageOrPath: string,
  locale: Locale,
  mode: PolicyMode = policyMode,
): PageSeo {
  const meta = getT(locale, "meta");
  if (isPrivateAuthPath(pageOrPath)) {
    const authT = getT(locale, "auth");
    return {
      title: `${authT("meta.title")} | ${hotel.name}`,
      description: authT("meta.description"),
      canonicalPath: pageOrPath,
      noindex: true,
    };
  }
  const serverKey = siteRoutes.find((route) => route.id === pageOrPath);
  const pageKey = (serverKey ?? siteRouteForPath(pageOrPath))?.id;

  if (pageKey) {
    const policy = getPolicyPage(mode, pageKey);
    if (policy) {
      const pt = getT(locale, policy.namespace);
      return {
        title: `${pt(`pages.${policy.id}.title`)} | ${hotel.name}`,
        description: pt(`pages.${policy.id}.description`),
        canonicalPath: policy.path,
        noindex: !policy.indexable,
      };
    }

    if (mode === "live" && !policy && pageKey !== "home") {
      const fallback = siteRouteForPath(pageOrPath) ?? serverKey;
      return {
        title: `${getT(locale, "notfound")("title")} | ${hotel.name}`,
        description: getT(locale, "notfound")("body"),
        canonicalPath: fallback?.path ?? "/",
        noindex: true,
      };
    }
  }

  // Route head() reaches the server with a page key; localize from ?lang.
  if (pageKey && serverKey && SECTION_NAMESPACE[pageKey]) {
    const ns = SECTION_NAMESPACE[pageKey];
    const st = getT(locale, ns);
    const title = pageKey === "home" ? meta("site.title") : `${st("title")} | ${hotel.name}`;
    const description =
      pageKey === "home"
        ? meta("site.description")
        : `${st("subtitle")} ${meta("site.description")}`;
    return { title, description, canonicalPath: hotelPaths[pageKey], noindex: false };
  }

  const slug = pageOrPath.startsWith("/rooms/") ? pageOrPath.slice("/rooms/".length) : null;

  // Category detail pages (single, double, triple)
  if (slug && (ALL_CATEGORY_IDS as readonly string[]).includes(slug)) {
    const roomsT = getT(locale, "rooms");
    const categoryName = roomsT(`rates.${slug}` as `rates.${typeof slug}`);
    return {
      title: `${categoryName} | ${hotel.name}`,
      description: `${meta("pages.rooms.description")} ${categoryName}.`,
      canonicalPath: `/rooms/${slug}`,
      noindex: false,
    };
  }

  const room = slug ? getPublishedRooms().find((item) => item.id === slug) : undefined;
  if (room) {
    const roomT = getT(locale, "room");
    const roomTitle = roomT(`items.${room.id}.name`);
    return {
      title: `${roomTitle} | ${hotel.name}`,
      description: `${meta("pages.rooms.description")} ${roomTitle}.`,
      canonicalPath: `/rooms/${room.id}`,
      noindex: false,
    };
  }

  const page = (siteRouteForPath(pageOrPath)?.id ?? "home") as HotelPageKey;
  if (page === "home") {
    return {
      title: meta("site.title"),
      description: meta("site.description"),
      canonicalPath: hotelPaths.home,
      noindex: false,
    };
  }

  const pageMetaTitle = meta(`pages.${page}.title`);
  const pageMetaDescription = meta(`pages.${page}.description`);
  if (pageMetaTitle && !pageMetaTitle.startsWith("pages.")) {
    return {
      title: pageMetaTitle,
      description: pageMetaDescription,
      canonicalPath: hotelPaths[page],
      noindex: false,
    };
  }

  const ns = SECTION_NAMESPACE[page];
  if (!ns) {
    return {
      title: meta("site.title"),
      description: meta("site.description"),
      canonicalPath: hotelPaths[page],
      noindex: true,
    };
  }
  const sectionT = getT(locale, ns);
  return {
    title: `${sectionT("title")} | ${hotel.name}`,
    description: `${sectionT("subtitle")} ${meta("site.description")}`,
    canonicalPath: hotelPaths[page],
    noindex: false,
  };
}
