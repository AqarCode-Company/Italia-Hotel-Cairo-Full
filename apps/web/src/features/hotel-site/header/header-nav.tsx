import { Link } from "@tanstack/react-router";
import { useSiteCopy } from "../site-context";
import { navItems } from "./nav-items";

export function HeaderNav() {
  const { t } = useSiteCopy();
  return (
    <nav
      className="col-start-2 hidden max-w-full items-center justify-center gap-0.5 rounded-full border border-border bg-foreground/5 px-1.5 py-1 xl:flex"
      aria-label={t("aria.mainNavigation")}
    >
      {navItems.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          activeOptions={{ exact: true }}
          className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2 text-[0.8rem] text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:px-2.5 2xl:text-sm"
          activeProps={{
            className:
              "inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-background px-2 text-[0.8rem] font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:px-2.5 2xl:text-sm",
          }}
        >
          {t(`nav.${item.key}`)}
        </Link>
      ))}
    </nav>
  );
}
