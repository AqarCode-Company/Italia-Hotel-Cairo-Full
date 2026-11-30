import { Link } from "@tanstack/react-router";
import { useSiteCopy } from "../site-context";
import { navItems } from "./nav-items";

export function HeaderNav() {
  const { t } = useSiteCopy();
  const primaryItems = navItems.filter((item) => item.primary);

  return (
    <nav
      className="hidden items-center gap-1 rounded-full border border-border bg-foreground/5 px-2 py-1 md:flex"
      aria-label={t("aria.mainNavigation")}
    >
      {primaryItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className="nav-link inline-flex min-h-11 items-center justify-center rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          activeProps={{
            className:
              "inline-flex min-h-11 items-center justify-center rounded-full bg-background px-3 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          }}
        >
          {t(`nav.${item.key}`)}
        </Link>
      ))}
    </nav>
  );
}
