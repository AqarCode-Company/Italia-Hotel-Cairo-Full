import { Link, useRouterState } from "@tanstack/react-router";
import { BedDouble, Home, MapPin, MessageCircle } from "lucide-react";
import { useSiteCopy } from "../site-context-hooks";

const floatingItems = [
  { id: "home", key: "home", to: "/", icon: Home },
  { id: "rooms", key: "rooms", to: "/rooms", icon: BedDouble },
  { id: "location", key: "location", to: "/location", icon: MapPin },
  { id: "booking", key: "booking", to: "/booking", icon: MessageCircle },
] as const;

export function FloatingNavigation() {
  const { t: tNav } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname === "/booking") return null;

  return (
    <nav
      className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit items-center gap-1 rounded-full border border-border/80 bg-card/92 p-1.5 shadow-lift backdrop-blur-xl md:hidden"
      aria-label={tA11y("mobileNavigation")}
    >
      {floatingItems.map((item) => {
        const label = tNav(item.key);
        return (
          <Link
            key={item.id}
            to={item.to}
            className="flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-full px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
            activeProps={{
              className:
                "flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-muted px-3 py-2 text-primary",
            }}
            activeOptions={{ exact: item.to === "/" }}
            aria-label={label}
          >
            <item.icon className="size-5" aria-hidden="true" />
            <span className="text-xs font-medium leading-none">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
