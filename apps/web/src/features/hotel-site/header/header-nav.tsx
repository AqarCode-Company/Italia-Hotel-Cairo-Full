import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { primaryNavItems } from "./nav-items";

export function HeaderNav({ overHero = false }: { overHero?: boolean }) {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tNav } = useSiteCopy("nav");
  return (
    <nav
      className={cn(
        "hidden max-w-full items-center justify-center gap-3 rounded-full border px-4 py-1.5 backdrop-blur-sm transition-all duration-300 md:flex lg:gap-6 lg:px-7",
        overHero ? "border-white/20 bg-white/10" : "border-border bg-foreground/5",
      )}
      aria-label={tA11y("mainNavigation")}
    >
      {primaryNavItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className={cn(
            "inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:text-sm",
            overHero
              ? "text-white/80 hover:text-white"
              : "text-foreground/80 hover:text-foreground",
          )}
          activeProps={{
            className: cn(
              "inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:text-sm",
              overHero ? "bg-white/15 text-white" : "bg-background text-primary shadow-soft",
            ),
          }}
        >
          {tNav(item.key)}
        </Link>
      ))}
    </nav>
  );
}
