import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { primaryNavItems } from "./nav-items";

const LINK_CLASS =
  "inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 text-xs font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-5 lg:text-sm";

/**
 * Primary links inside a notch that hangs from the top edge. Once the page
 * scrolls (`docked`), the notch gives way to a plain pill in the compact bar.
 * `-top-px` covers the bar's transparent border, which would show as a thin line.
 */
export function HeaderNav({ docked = false }: { docked?: boolean }) {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tNav } = useSiteCopy("nav");
  return (
    <nav
      className={cn(
        "absolute start-1/2 hidden -translate-x-1/2 items-center gap-1.5 rtl:translate-x-1/2 md:flex",
        docked ? "top-1/2 -translate-y-1/2 rounded-full bg-foreground p-1" : "-top-px h-16 px-14",
      )}
      aria-label={tA11y("mainNavigation")}
    >
      {!docked && (
        <svg
          viewBox="0 0 400 64"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 -z-10 size-full fill-foreground"
        >
          <path d="M0 0H400C386 0 380 6 374 15L352 48C345 59 338 64 325 64H75C62 64 55 59 48 48L26 15C20 6 14 0 0 0Z" />
        </svg>
      )}
      {primaryNavItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className={cn(
            LINK_CLASS,
            "border-background/30 text-background hover:border-background hover:bg-background/10",
          )}
          activeProps={{
            className: cn(LINK_CLASS, "border-background bg-background text-foreground"),
          }}
        >
          {tNav(item.key)}
        </Link>
      ))}
    </nav>
  );
}
