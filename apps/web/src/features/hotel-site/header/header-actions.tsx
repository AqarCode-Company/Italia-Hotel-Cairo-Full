import { Link } from "@tanstack/react-router";
import { CalendarDays, Languages, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AuthHeaderLink } from "@/features/auth/header-entry";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { cn } from "@/lib/utils";
import { useHotelSite, useSiteCopy } from "../site-context-hooks";
import { toggleLocale } from "@/i18n/config";

function actionToneClass(overHero: boolean) {
  return overHero
    ? "border-white/20 bg-white/10 text-white/85 hover:bg-white/20 hover:text-white"
    : "border-border bg-foreground/5 text-foreground/80 hover:bg-foreground/10 hover:text-foreground";
}

function LanguageButton({
  className = "",
  overHero = false,
}: {
  className?: string;
  overHero?: boolean;
}) {
  const { locale } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const { setLocale } = useHotelSite();
  const label = tA11y("languageToggle");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={cn(
            "size-10 shrink-0 rounded-full transition-all duration-300",
            actionToneClass(overHero),
            className,
          )}
          aria-label={label}
          onClick={() => setLocale(toggleLocale(locale))}
        >
          <Languages aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function ThemeButton({
  className = "",
  overHero = false,
}: {
  className?: string;
  overHero?: boolean;
}) {
  const { t: tTheme } = useSiteCopy("theme");
  const { resolvedTheme, toggleTheme } = useHotelSite();
  const Icon = resolvedTheme === "dark" ? Sun : Moon;
  const label = resolvedTheme === "dark" ? tTheme("switchToLight") : tTheme("switchToDark");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className={cn(
            "size-10 shrink-0 rounded-full transition-all duration-300",
            actionToneClass(overHero),
            className,
          )}
          aria-label={label}
          onClick={(event) => toggleTheme(event.currentTarget)}
        >
          <Icon aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function HeaderActions({ overHero = false }: { overHero?: boolean }) {
  const { t: tNav } = useSiteCopy("nav");
  const label = tNav("book");
  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <LanguageButton overHero={overHero} />
      <ThemeButton overHero={overHero} />
      <NotificationBell overHero={overHero} />
      <AuthHeaderLink overHero={overHero} />
      <Button
        asChild
        className="group h-10 w-10 shrink-0 rounded-full bg-brand-gold px-0 text-primary-foreground transition-all duration-300 hover:bg-brand-gold/90 hover:shadow-gold lg:w-auto lg:gap-2 lg:px-5"
      >
        <Link to="/booking" aria-label={label} title={label}>
          <span className="hidden text-sm font-semibold lg:inline">{label}</span>
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-foreground/90 text-background transition-transform duration-300 group-hover:scale-105">
            <CalendarDays className="size-3.5" aria-hidden="true" />
          </span>
        </Link>
      </Button>
    </div>
  );
}
