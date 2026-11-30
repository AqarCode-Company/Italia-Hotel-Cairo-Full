import { Link } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHotelSite, useSiteCopy } from "../site-context";

export function LanguageButton({ className = "" }: { className?: string }) {
  const { t, locale } = useSiteCopy();
  const { setLocale } = useHotelSite();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={`rounded-full border-border bg-background/70 px-3 ${className}`}
      aria-label={t("aria.languageToggle")}
      onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
    >
      {t("nav.switchLanguage")}
    </Button>
  );
}

export function ThemeButton({ className = "" }: { className?: string }) {
  const { t } = useSiteCopy();
  const { resolvedTheme, toggleTheme } = useHotelSite();
  const Icon = resolvedTheme === "dark" ? Sun : Moon;
  const label = resolvedTheme === "dark" ? t("theme.switchToLight") : t("theme.switchToDark");
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={`rounded-full border-border bg-background/70 ${className}`}
      aria-label={label}
      title={label}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export function HeaderActions({ menuOpen = false }: { menuOpen?: boolean }) {
  const { t } = useSiteCopy();
  return (
    <>
      <div className="hidden shrink-0 items-center gap-2 md:flex">
        <LanguageButton className="min-h-11" />
        <ThemeButton className="size-11" />
        <Button asChild className="min-h-11 rounded-full px-4">
          <Link to="/contact" aria-label={t("nav.book")}>
            {t("nav.book")}
          </Link>
        </Button>
      </div>
      <Button
        asChild
        size="sm"
        className={`${menuOpen ? "hidden" : "sm:inline-flex"} hidden min-h-10 rounded-full px-3 md:hidden`}
      >
        <Link to="/contact" aria-label={t("nav.book")}>
          {t("nav.book")}
        </Link>
      </Button>
    </>
  );
}
