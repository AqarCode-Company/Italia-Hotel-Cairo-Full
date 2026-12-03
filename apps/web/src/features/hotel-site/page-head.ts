import { defaultLocale, type Locale } from "@/i18n/config";
import { resolveLocaleFromMatch } from "@/i18n/initial-locale";
import { getPageSeo } from "./seo";
import { type HotelPageKey } from "./site-routes";
import { type CategoryId } from "@/data/room-categories";

export { hotelPaths, type HotelPageKey } from "./site-routes";

/** @deprecated Old room detail — now redirects to category page. Kept for backward compat. */
export function findPublishedRoom(_slug: string): undefined {
  return undefined;
}

function categoryPath(categoryId: CategoryId): string {
  return `/rooms/${categoryId}`;
}

/** Resolve the visitor locale from a route head match without requiring validateSearch. */
export function localeFromHeadContext(ctx: {
  match: { search?: unknown; searchStr?: string };
}): Locale {
  return resolveLocaleFromMatch(ctx.match);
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

/** SEO for a category detail page. */
export function categoryPageHead(categoryId: CategoryId, locale: Locale = defaultLocale) {
  const seo = getPageSeo(categoryPath(categoryId), locale);
  return pageHead(seo.title, seo.description, seo.canonicalPath, seo.noindex);
}

/** @deprecated Returns null — old room slugs now redirect. */
export function roomPageHead(_slug: string, _locale?: Locale): null {
  return null;
}
