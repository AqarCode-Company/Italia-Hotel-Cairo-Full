import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { useSiteCopy } from "../site-context";
import { HeaderActions } from "./header-actions";
import { HeaderNav } from "./header-nav";
import { SiteMenu } from "./site-menu";

function LogoLockup() {
  const { t, locale } = useSiteCopy();
  return (
    <Link
      to="/"
      className="inline-flex min-w-0 shrink-0 items-center gap-2"
      aria-label={t("aria.logo")}
    >
      <img
        className="size-10 shrink-0 rounded-full object-cover sm:size-11"
        src={logo.url}
        alt={logo.alt[locale]}
        width="44"
        height="44"
      />
      <span className="min-w-0">
        <span className="block truncate font-display text-sm font-bold leading-none text-foreground sm:text-lg">
          {hotel.name}
        </span>
        <span className="mt-1 hidden truncate text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:block">
          {t("footer.locationLabel")}
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const { t } = useSiteCopy();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="pointer-events-none sticky top-0 z-40 h-[4.75rem] pt-3">
      <a
        href="#main-content"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        {t("nav.skip")}
      </a>
      <div
        className={`pointer-events-auto relative mx-auto w-[min(100%_-_1.5rem,72rem)] max-w-6xl rounded-full border border-border/70 backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "bg-background/90 py-1.5 shadow-lift"
            : "bg-[var(--surface-glass)] py-2.5 shadow-soft"
        }`}
      >
        <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 sm:gap-3 sm:px-4">
          <LogoLockup />
          <HeaderNav />
          <div className="col-start-3 flex shrink-0 items-center justify-self-end gap-2">
            <HeaderActions menuOpen={menuOpen} />
            <SiteMenu onOpenChange={setMenuOpen} />
          </div>
        </div>
      </div>
    </header>
  );
}
