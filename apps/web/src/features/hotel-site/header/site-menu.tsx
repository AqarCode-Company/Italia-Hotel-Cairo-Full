import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteCopy } from "../site-context";
import { LanguageButton, ThemeButton } from "./header-actions";
import { navItems } from "./nav-items";

export function SiteMenu({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const { t } = useSiteCopy();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => onOpenChange?.(open), [onOpenChange, open]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      setDesktop(media.matches);
      setOpen(false);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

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

  const visibleItems = desktop ? navItems.filter((item) => !item.primary) : navItems;
  const panelInitial = reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 };
  const panelAnimate = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 };

  return (
    <div ref={rootRef} className="relative shrink-0" onKeyDown={onKeyDown} onBlur={onBlur}>
      <Button
        ref={triggerRef}
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-controls="hotel-site-menu-panel"
        aria-label={open ? t("nav.closeMenu") : desktop ? t("nav.more") : t("nav.openMenu")}
        className="min-h-11 min-w-11 rounded-full border-border bg-background/70 md:min-w-11"
        onClick={toggle}
      >
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
          className="inline-flex"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </motion.span>
        <span className="hidden md:inline">{t("nav.more")}</span>
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="hotel-site-menu-panel"
            initial={panelInitial}
            animate={panelAnimate}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
            transition={
              reduceMotion ? { duration: 0.15 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute end-0 top-[calc(100%+0.5rem)] z-50 max-h-[min(70vh,36rem)] w-[min(100vw_-_1.5rem,22rem)] origin-top-right overflow-y-auto rounded-3xl border border-border/70 bg-[var(--surface-glass)] p-2 shadow-lift backdrop-blur-2xl ltr:origin-top-right rtl:origin-top-left"
          >
            <nav aria-label={t("aria.mainNavigation")} className="grid gap-1">
              {visibleItems.map((item, index) => (
                <motion.div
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
                    {t(`nav.${item.key}`)}
                  </Link>
                </motion.div>
              ))}
            </nav>

            {!desktop && (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                <LanguageButton className="min-h-11" />
                <ThemeButton className="size-11" />
                <div className="min-w-full pt-1">
                  <Button asChild className="min-h-11 w-full rounded-full md:hidden">
                    <Link to="/contact" onClick={() => setOpen(false)}>
                      {t("nav.book")}
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
