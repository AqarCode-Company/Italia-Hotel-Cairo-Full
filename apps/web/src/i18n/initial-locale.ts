import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import {
  defaultLocale,
  explicitLocaleFromSearch,
  getInitialLocale,
  isLocale,
  parseLocaleCookie,
  type Locale,
} from "./config";

/**
 * Resolves the locale used by the first server render and the first client
 * render. The server reads the `?lang` query and the persisted locale cookie
 * (localStorage is not available during SSR), so both renders agree and React
 * hydrates without swapping languages.
 */
export const resolveInitialLocale = createIsomorphicFn()
  .server((searchStr?: string) => {
    const query = explicitLocaleFromSearch(searchStr);
    if (query) return query;
    try {
      return parseLocaleCookie(getRequestHeader("cookie")) ?? defaultLocale;
    } catch {
      return defaultLocale;
    }
  })
  .client(() => getInitialLocale());

/**
 * Resolves the locale from a route head match. The router may expose the
 * parsed `search` object, a raw `searchStr`, or both depending on the render
 * phase, so check the parsed query first.
 */
export function resolveLocaleFromMatch(match: { search?: unknown; searchStr?: string }): Locale {
  const search = match.search as { lang?: unknown } | undefined;
  if (isLocale(search?.lang)) return search.lang;
  return resolveInitialLocale(match.searchStr);
}
