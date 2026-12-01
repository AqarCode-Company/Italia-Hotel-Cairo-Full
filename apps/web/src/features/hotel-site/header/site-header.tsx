import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { HeaderActions } from "./header-actions";
import { HeaderNav } from "./header-nav";
import { SiteMenu } from "./site-menu";

function LogoLockup({ overHero }: { overHero: boolean }) {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tHotel } = useSiteCopy("hotel");
  const { t: tGallery } = useSiteCopy("gallery");
  return (
    <Link
      to="/"
      className="inline-flex min-w-0 shrink-0 items-center gap-2.5"
      aria-label={tA11y("logo")}
    >
      <img
        className={cn(
          "size-9 shrink-0 rounded-full object-cover ring-1 transition-all duration-300 sm:size-10",
          overHero ? "ring-white/25" : "ring-border/60",
        )}
        src={logo.url}
        alt={tGallery("logo.alt")}
        width="40"
        height="40"
      />
      <span className="min-w-0">
        <span
          className={cn(
            "block truncate font-display text-base font-extrabold leading-none tracking-tight transition-colors duration-300 rtl:font-body sm:text-lg",
            overHero ? "text-white" : "text-foreground",
          )}
        >
          {hotel.name}
        </span>
        <span
          className={cn(
            "mt-1 hidden truncate text-xs font-semibold uppercase tracking-eyebrow transition-colors duration-300 rtl:tracking-normal sm:block",
            overHero ? "text-white/75" : "text-muted-foreground",
          )}
        >
          {tHotel("locationLabel")}
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { t } = useSiteCopy("nav");
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 20);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const overHero = pathname === "/" && !scrolled;

  return (
    <header className="pointer-events-none sticky top-0 z-50 flex h-header justify-center px-4 pt-3 sm:px-6 lg:px-8">
      <a
        href="#main-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("skip")}
      </a>
      <div
        className={cn(
          "pointer-events-auto relative flex w-full items-center justify-between gap-2 transition-all duration-500 ease-in-out",
          scrolled
            ? "max-w-5xl rounded-full border border-border bg-background/80 px-4 py-2 shadow-2xl backdrop-blur-md sm:px-6"
            : "max-w-7xl rounded-full border border-transparent bg-transparent px-2 py-2.5 sm:px-4",
        )}
      >
        <LogoLockup overHero={overHero} />
        <HeaderNav overHero={overHero} />
        <div className="flex shrink-0 items-center gap-2">
          <HeaderActions overHero={overHero} />
          <SiteMenu overHero={overHero} />
        </div>
      </div>
    </header>
  );
}
