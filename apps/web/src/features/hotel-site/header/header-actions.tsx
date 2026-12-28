import { Link } from "@tanstack/react-router";
import { CalendarDays, Languages, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AuthHeaderLink } from "@/features/auth/header-entry";
import { NotificationBell } from "@/features/notifications/notification-bell";
import { cn } from "@/lib/utils";
import { useHotelSite, useSiteCopy } from "../site-context-hooks";
import { HEADER_CONTROL_CLASS } from "./header-control";
import { toggleLocale } from "@/i18n/config";

function LanguageButton({ className = "" }: { className?: string }) {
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
          className={cn(HEADER_CONTROL_CLASS, className)}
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

function ThemeButton({ className = "" }: { className?: string }) {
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
          className={cn(HEADER_CONTROL_CLASS, className)}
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

export function HeaderActions() {
  const { t: tNav } = useSiteCopy("nav");
  const label = tNav("book");
  return (
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <LanguageButton />
      <ThemeButton />
      <NotificationBell />
      <AuthHeaderLink />
      {/* Phones already have a booking entry in the floating navigation. */}
      <Button
        asChild
        className="group hidden h-10 shrink-0 gap-2 rounded-full bg-muted p-1 text-foreground transition-colors duration-300 hover:bg-accent md:inline-flex xl:ps-5"
      >
        <Link to="/booking" aria-label={label} title={label}>
          <span className="hidden text-sm font-semibold xl:inline">{label}</span>
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:rotate-12">
            <CalendarDays className="size-4" aria-hidden="true" />
          </span>
        </Link>
      </Button>
    </div>
  );
}
