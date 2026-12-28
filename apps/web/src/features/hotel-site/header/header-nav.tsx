import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { primaryNavItems } from "./nav-items";

const LINK_CLASS =
  "inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 text-xs font-medium transition-colors duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring lg:px-5 lg:text-sm";

/**
 * Primary links inside a notch that hangs from the top edge. Once the page
 * scrolls (`docked`), the notch fades and leaves the plain pill behind it. Both
 * shapes share one box, so the links never move between the two states.
 * `atScreenEdge` extends the notch upwards, to cover the gap while the bar
 * slides between the home page's frame and the top of the screen.
 */
export function HeaderNav({
  docked = false,
  atScreenEdge = false,
}: {
  docked?: boolean;
  atScreenEdge?: boolean;
}) {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tNav } = useSiteCopy("nav");
  return (
    <nav
      className="absolute start-1/2 top-0 hidden h-16 -translate-x-1/2 items-center gap-1.5 px-14 rtl:translate-x-1/2 md:flex"
      aria-label={tA11y("mainNavigation")}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-13 inset-y-2.5 -z-10 rounded-full bg-foreground"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 -top-px h-16 text-foreground transition-[opacity,translate] duration-400 -z-10",
          docked && "-translate-y-2 opacity-0",
        )}
      >
        {atScreenEdge && <span className="absolute inset-x-0 bottom-full h-5 bg-current" />}
        <svg viewBox="0 0 400 64" preserveAspectRatio="none" className="size-full fill-current">
          <path d="M0 0H400C386 0 380 6 374 15L352 48C345 59 338 64 325 64H75C62 64 55 59 48 48L26 15C20 6 14 0 0 0Z" />
        </svg>
      </span>
      {primaryNavItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className={LINK_CLASS}
          activeProps={{ className: "border-background bg-background text-foreground" }}
          inactiveProps={{
            className:
              "border-background/30 text-background hover:border-background hover:bg-background/10",
          }}
        >
          {tNav(item.key)}
        </Link>
      ))}
    </nav>
  );
}
