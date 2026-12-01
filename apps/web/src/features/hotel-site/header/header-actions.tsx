import { Link } from "@tanstack/react-router";
import { CalendarDays, Languages, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useHotelSite, useSiteCopy } from "../site-context";
import { toggleLocale } from "@/i18n/config";

export function LanguageButton({ className = "" }: { className?: string }) {
  const { locale } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const { setLocale } = useHotelSite();
  const label = tA11y("languageToggle");
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn("size-10 shrink-0 rounded-full border-border bg-background/70", className)}
      aria-label={label}
      title={label}
      onClick={() => setLocale(toggleLocale(locale))}
    >
      <Languages aria-hidden="true" />
    </Button>
  );
}

export function ThemeButton({ className = "" }: { className?: string }) {
  const { t: tTheme } = useSiteCopy("theme");
  const { t: tA11y } = useSiteCopy("a11y");
  const { resolvedTheme, toggleTheme } = useHotelSite();
  const Icon = resolvedTheme === "dark" ? Sun : Moon;
  const label = resolvedTheme === "dark" ? tTheme("switchToLight") : tTheme("switchToDark");
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn("size-10 shrink-0 rounded-full border-border bg-background/70", className)}
      aria-label={label}
      title={label}
      onClick={(event) => toggleTheme(event.currentTarget)}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export function HeaderActions() {
  const { t: tNav } = useSiteCopy("nav");
  const label = tNav("book");
  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
      <LanguageButton />
      <ThemeButton />
      <Button asChild size="icon" className="size-10 shrink-0 rounded-full">
        <Link to="/contact" aria-label={label} title={label}>
          <CalendarDays aria-hidden="true" />
        </Link>
      </Button>
    </div>
  );
}
