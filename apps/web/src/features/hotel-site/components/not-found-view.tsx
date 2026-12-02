import { useContext } from "react";
import { Link } from "@tanstack/react-router";
import { m, useReducedMotion } from "framer-motion";
import { BedDouble, Compass, Home, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { resolveInitialLocale } from "@/i18n/initial-locale";
import { HotelSiteContext } from "../site-context-hooks";

const EASE = [0.22, 1, 0.36, 1] as const;

export function NotFoundView() {
  // The root not-found component can render outside HotelSiteProvider.
  const site = useContext(HotelSiteContext);
  const { t } = useTranslation("notfound", {
    lng: site?.locale ?? resolveInitialLocale(),
  });
  const reduceMotion = useReducedMotion() ?? false;

  const fadeUp = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EASE },
        };

  return (
    <section className="relative flex min-h-[72dvh] items-center justify-center overflow-hidden bg-background px-4 py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold/10 blur-3xl sm:size-[28rem]"
      />

      <m.div
        {...fadeUp(0)}
        className="relative z-10 w-full max-w-lg rounded-3xl border border-border/80 bg-card/80 p-8 text-center shadow-lift backdrop-blur-md sm:p-12"
      >
        <m.div
          animate={reduceMotion ? { y: 0 } : { y: [-3, 3, -3] }}
          transition={{
            duration: reduceMotion ? 0 : 4.2,
            repeat: reduceMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="mx-auto mb-5 grid size-14 place-items-center rounded-full border border-brand-gold/35 bg-brand-gold/10 text-brand-gold shadow-soft"
        >
          <Compass className="size-6" aria-hidden="true" />
        </m.div>

        <m.h1
          {...fadeUp(0.06)}
          className="font-display text-[clamp(4.5rem,14vw,7.5rem)] font-bold leading-none tracking-tight text-foreground"
        >
          404
        </m.h1>

        <m.div {...fadeUp(0.12)} className="mx-auto my-4 h-px w-12 bg-brand-gold/70" />

        <m.h2
          {...fadeUp(0.16)}
          className="font-display text-2xl font-semibold text-foreground sm:text-3xl"
        >
          {t("title")}
        </m.h2>

        <m.p
          {...fadeUp(0.22)}
          className="mx-auto mt-3 max-w-sm text-sm leading-7 text-muted-foreground"
        >
          {t("body")}
        </m.p>

        <m.div
          {...fadeUp(0.28)}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
        >
          <Button
            asChild
            size="lg"
            className="min-h-11 rounded-full bg-brand-gold px-6 text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-gold/90 hover:shadow-gold"
          >
            <Link to="/">
              <Home className="size-4" aria-hidden="true" />
              {t("home")}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="min-h-11 rounded-full px-5 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Link to="/rooms">
              <BedDouble className="size-4" aria-hidden="true" />
              {t("rooms")}
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="min-h-11 rounded-full px-5 transition-all duration-300 hover:-translate-y-0.5"
          >
            <Link to="/contact">
              <MessageCircle className="size-4" aria-hidden="true" />
              {t("contact")}
            </Link>
          </Button>
        </m.div>
      </m.div>
    </section>
  );
}
