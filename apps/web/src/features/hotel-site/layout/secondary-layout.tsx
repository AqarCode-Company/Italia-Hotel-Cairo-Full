import { Link, useRouterState } from "@tanstack/react-router";
import { photoByKey } from "@/data/gallery";
import { policyMode } from "@/data/policies";
import { isVisiblePagePath } from "@/lib/published";
import { useSiteCopy } from "../site-context-hooks";
import { SkeletonImage } from "../components/skeleton-image";
import { cn } from "@/lib/utils";

/**
 * Layout for secondary pages: FAQ, reviews, policy pages, about, how-to-book.
 *
 * lg+:  three columns — sidebar | content | decorative image (sticky)
 * md:   two columns  — sidebar | content (image hidden, not rendered)
 * <md:  single column — horizontal scrollable tab nav + content
 *
 * RTL: sidebar is on the end side, image on the start side.
 * Uses logical CSS only. No position:fixed.
 *
 * OWNER TO REVIEW: decorative image selection per page.
 */

// Decorative image shown on the end side at lg+. All keys from gallery.ts.
// OWNER TO REVIEW: confirm these image assignments are appropriate.
const PAGE_SIDE_IMAGES: Readonly<Record<string, string>> = {
  faq: "facilities-1",
  privacy: "details-1",
  terms: "details-1",
  cancellation: "room-beds-2",
  "hotel-policies": "room-1",
  cookies: "skyline",
  accessibility: "lounge-1",
  "legal-notice": "skyline",
  about: "facilities-1",
  "how-to-book": "room-beds-2",
  reviews: "lounge-1",
};

const ALL_SECONDARY_PATHS = [
  "/faq",
  "/reviews",
  "/about",
  "/how-to-book",
  "/hotel-policies",
  "/privacy",
  "/terms",
  "/cancellation",
  "/cookies",
  "/accessibility",
  "/legal-notice",
] as const;

type SecondaryPath = (typeof ALL_SECONDARY_PATHS)[number];

const NAV_KEY_MAP: Readonly<Record<SecondaryPath, string>> = {
  "/faq": "faq",
  "/reviews": "reviews",
  "/about": "about",
  "/how-to-book": "howToBook",
  "/hotel-policies": "hotelPolicies",
  "/privacy": "privacy",
  "/terms": "terms",
  "/cancellation": "cancellation",
  "/cookies": "cookies",
  "/accessibility": "accessibility",
  "/legal-notice": "legalNotice",
};

interface Props {
  pageKey: string;
  children: React.ReactNode;
}

export function SecondaryLayout({ pageKey, children }: Props) {
  const { t: tNav } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Show only pages visible in the current mode (policy pages need to be published)
  const visiblePaths = ALL_SECONDARY_PATHS.filter((path) => isVisiblePagePath(path, policyMode));

  const sideImageKey = PAGE_SIDE_IMAGES[pageKey];
  const sideImage = sideImageKey ? photoByKey(sideImageKey) : undefined;
  const navLabel = tA11y("secondaryNavigation");

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8 lg:py-20">
      <div className="lg:grid lg:grid-cols-[14rem_1fr_11rem] lg:gap-10 xl:grid-cols-[16rem_1fr_13rem]">
        {/* Sidebar — lg+ only, sticky */}
        <aside className="hidden lg:block" aria-label={navLabel}>
          <nav className="sticky top-24 max-h-[calc(100dvh-6rem)] self-start overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-soft">
            <ul className="space-y-0.5">
              {visiblePaths.map((path) => {
                const isActive = pathname === path;
                const navKey = NAV_KEY_MAP[path];
                return (
                  <li key={path}>
                    <Link
                      to={path}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {tNav(navKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Mobile/tablet tab nav — below lg */}
        <div className="lg:hidden" aria-label={navLabel}>
          <nav className="sticky top-20 z-10 -mx-4 mb-6 overflow-x-auto bg-background/95 px-4 pb-3 pt-2 backdrop-blur-sm sm:-mx-6 sm:px-6">
            <ul className="flex gap-1.5 whitespace-nowrap">
              {visiblePaths.map((path) => {
                const isActive = pathname === path;
                const navKey = NAV_KEY_MAP[path];
                return (
                  <li key={path}>
                    <Link
                      to={path}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {tNav(navKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Main content */}
        <main id="main-content" className="min-w-0">
          {children}
        </main>

        {/* Decorative image — lg+ only. Hidden at md, not rendered at sm. */}
        {sideImage && (
          <aside className="hidden lg:block" aria-hidden="true">
            <div className="sticky top-24 self-start overflow-hidden rounded-xl bg-muted shadow-soft">
              <SkeletonImage
                url={sideImage.url}
                usage="editorial"
                alt=""
                width="400"
                height="533"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
