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
      className="fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto flex w-fit max-w-[calc(100vw-1.5rem)] items-center gap-0.5 rounded-full border border-border/80 bg-card/92 p-1 shadow-lift backdrop-blur-xl md:hidden"
      aria-label={tA11y("mobileNavigation")}
    >
      {floatingItems.map((item) => {
        const label = tNav(item.key);
        return (
          <Link
            key={item.id}
            to={item.to}
            className="flex min-h-10 min-w-0 flex-row items-center justify-center gap-1 rounded-full px-1.5 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
            activeProps={{
              className:
                "flex min-h-10 min-w-0 flex-row items-center justify-center gap-1 rounded-full bg-muted px-1.5 py-2 text-primary",
            }}
            activeOptions={{ exact: item.to === "/" }}
            aria-label={label}
          >
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap text-[11px] font-medium leading-none">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
