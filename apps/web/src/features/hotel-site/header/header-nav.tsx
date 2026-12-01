import { Link } from "@tanstack/react-router";
import { useSiteCopy } from "../site-context";
import { primaryNavItems } from "./nav-items";

export function HeaderNav() {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tNav } = useSiteCopy("nav");
  return (
    <nav
      className="col-start-2 hidden max-w-full items-center justify-center gap-0.5 rounded-full border border-border bg-foreground/5 px-1.5 py-1 md:flex"
      aria-label={tA11y("mainNavigation")}
    >
      {primaryNavItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-2 lg:text-nav 2xl:px-2.5 2xl:text-sm"
          activeProps={{
            className:
              "inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-background px-1.5 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:px-2 lg:text-nav 2xl:px-2.5 2xl:text-sm",
          }}
        >
          {tNav(item.key)}
        </Link>
      ))}
    </nav>
  );
}
