import { allPageRoutes, type SiteNavKey } from "./header/nav-items";

export const siteRoutes: Array<{ id: SiteNavKey; path: string; navKey: string }> =
  allPageRoutes.map(({ id, key, to }) => ({ id, path: to, navKey: key }));

export type HotelPageKey = SiteNavKey;

export function siteRouteForPath(path: string) {
  return siteRoutes.find((route) => route.path === path);
}

export const hotelPaths = Object.fromEntries(allPageRoutes.map(({ id, to }) => [id, to])) as Record<
  HotelPageKey,
  string
>;
