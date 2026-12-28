import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import type { SessionUser } from "./lib/auth/session";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient, user: null as SessionUser | null },
    scrollRestoration: true,
    // A new page opens at its top. Without this the global smooth scrolling runs
    // through the new page from the old scroll position.
    scrollRestorationBehavior: "instant",
    // Pointing at a link loads its code early, so the page opens on the click.
    defaultPreload: "intent",
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  return router;
};
