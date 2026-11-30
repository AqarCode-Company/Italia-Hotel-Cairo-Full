import { Link, useRouterState } from "@tanstack/react-router";
import { BedDouble, Home, MessageCircle } from "lucide-react";
import { useSiteCopy } from "../site-context";
import { navItems } from "../header/nav-items";

const floatingIconById = {
  home: Home,
  rooms: BedDouble,
  contact: MessageCircle,
} as const;

export function FloatingNavigation() {
  const { t } = useSiteCopy();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname === "/contact") return null;
  const items = navItems
    .filter((item) => item.id === "home" || item.id === "rooms" || item.id === "contact")
    .map((item) => ({ ...item, icon: floatingIconById[item.id], label: t(`nav.${item.key}`) }));

  return (
    <nav
      className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit items-center gap-1 rounded-full border border-border/80 bg-card/92 p-1.5 shadow-lift backdrop-blur-xl md:hidden"
      aria-label={t("aria.mobileNavigation")}
    >
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.to}
          className="flex min-w-16 flex-col items-center justify-center gap-0.5 rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
          activeProps={{
            className:
              "flex min-w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-muted px-3 py-2 text-primary",
          }}
          activeOptions={{ exact: item.to === "/" }}
          aria-label={item.label}
        >
          <item.icon className="size-5" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-none">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
