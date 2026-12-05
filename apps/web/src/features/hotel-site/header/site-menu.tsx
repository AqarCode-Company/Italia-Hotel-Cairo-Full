import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Bell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthHeaderLink } from "@/features/auth/header-entry";
import { useAuthSession } from "@/features/auth/session-hooks";
import { useNotifications } from "@/features/notifications/notifications-context";
import { badgeCount } from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { primaryNavItems } from "./nav-items";

export function SiteMenu({ overHero = false }: { overHero?: boolean }) {
  const { t: tNav } = useSiteCopy("nav");
  const { t: tAccount } = useSiteCopy("account");
  const { t: tA11y } = useSiteCopy("a11y");
  const { user } = useAuthSession();
  const { unread } = useNotifications();
  const unreadBadge = badgeCount(unread);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const closeAndReturnFocus = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      closeAndReturnFocus();
    }
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (open && !event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
  };

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && event.detail === 0) {
      requestAnimationFrame(() =>
        panelRef.current?.querySelector<HTMLElement>("a, button")?.focus(),
      );
    }
  };

  const panelInitial = reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 };
  const panelAnimate = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 };

  return (
    <div
      ref={rootRef}
      className="relative shrink-0 md:hidden"
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-controls="hotel-site-menu-panel"
        aria-label={open ? tNav("closeMenu") : tNav("openMenu")}
        className={cn(
          "size-10 min-h-10 min-w-10 rounded-full border transition-all duration-300",
          overHero
            ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
            : "border-border bg-foreground/5 text-foreground hover:bg-foreground/10",
        )}
        onClick={toggle}
      >
        <m.span
          aria-hidden="true"
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
          className="inline-flex"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </m.span>
      </Button>

      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id="hotel-site-menu-panel"
            initial={panelInitial}
            animate={panelAnimate}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={
              reduceMotion ? { duration: 0.15 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            data-slot="site-menu-panel"
            className="absolute end-0 top-[calc(100%+0.5rem)] z-50 max-h-[calc(100dvh-6.25rem)] w-[min(18rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] overscroll-y-contain overflow-y-auto rounded-3xl border border-border/60 bg-background/95 p-2 shadow-2xl backdrop-blur-xl ltr:origin-top-right rtl:origin-top-left"
          >
            <nav aria-label={tA11y("mainNavigation")} className="grid gap-0.5">
              {primaryNavItems.map((item, index) => (
                <m.div
                  key={item.id}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0.12 : 0.18,
                    delay: reduceMotion ? 0 : index * 0.03,
                  }}
                >
                  <Link
                    to={item.to}
                    activeOptions={{ exact: true }}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center justify-center rounded-2xl px-4 py-3 text-center text-base text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    activeProps={{
                      className:
                        "flex min-h-12 items-center justify-center rounded-2xl bg-muted px-4 py-3 text-center text-base font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    }}
                  >
                    {tNav(item.key)}
                  </Link>
                </m.div>
              ))}
            </nav>
            <div className="mt-1 border-t border-border/60 pt-1">
              {user ? (
                <Link
                  to="/account"
                  search={{ tab: "notifications" }}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center text-base text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Bell className="size-5" aria-hidden="true" />
                  <span>{tAccount("notifications.heading")}</span>
                  {unreadBadge ? (
                    <span className="rounded-full bg-brand-gold px-2 py-0.5 text-xs font-bold text-primary-foreground">
                      {unreadBadge}
                    </span>
                  ) : null}
                </Link>
              ) : null}
              <AuthHeaderLink mobile onNavigate={() => setOpen(false)} />
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
