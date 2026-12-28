import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { HeaderActions } from "./header-actions";
import { HeaderNav } from "./header-nav";
import { SiteMenu } from "./site-menu";

function LogoLockup() {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tHotel } = useSiteCopy("hotel");
  const { t: tGallery } = useSiteCopy("gallery");
  return (
    <Link
      to="/"
      className="inline-flex min-w-0 items-center gap-2.5 rounded-full focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={tA11y("logo")}
    >
      <img
        className="size-10 shrink-0 rounded-full object-cover ring-1 ring-border/60"
        src={logo.url}
        alt={tGallery("logo.alt")}
        width="40"
        height="40"
      />
      {/* Between md and lg the centred notch needs this space. */}
      <span className="min-w-0 md:hidden lg:block">
        <span className="block truncate font-body text-sm font-bold leading-none sm:text-base">
          {hotel.name}
        </span>
        <span className="mt-1.5 hidden truncate text-xs text-muted-foreground lg:block">
          {tHotel("locationLabel")}
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { t } = useSiteCopy("nav");
  // The page on screen, not the one being loaded: `location` changes first, and
  // the bar would move while the previous page is still visible.
  const isHome = useRouterState({ select: (state) => state.matches.at(-1)?.routeId === "/" });
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const update = () => setDocked(window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-header px-2 sm:px-3 lg:px-5">
      <a
        href="#main-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("skip")}
      </a>
      <div
        className={cn(
          "pointer-events-auto relative isolate mx-auto flex h-16 items-center justify-between gap-3 transition-[max-width,padding,translate] duration-400 ease-in-out",
          docked ? "max-w-5xl translate-y-2 px-3" : "max-w-full sm:px-6 lg:px-10",
          // On the home page the bar sits inside the hero frame.
          !docked && (isHome ? "translate-y-2 px-4 sm:translate-y-3 lg:translate-y-5" : "px-2"),
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-20 rounded-full border border-border bg-background/85 shadow-lift backdrop-blur-md transition-opacity duration-400",
            docked ? "opacity-100" : "opacity-0",
          )}
        />
        <LogoLockup />
        <HeaderNav docked={docked} atScreenEdge={!isHome} />
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <HeaderActions />
          <SiteMenu />
        </div>
      </div>
    </header>
  );
}
