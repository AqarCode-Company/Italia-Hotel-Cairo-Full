import { Link } from "@tanstack/react-router";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";

import { ArrowRight, Star } from "lucide-react";

import { Button } from "@/components/ui/button";

import { photoByKey, photoThumbUrl, responsiveImageProps } from "@/data/gallery";

import { hotel } from "@/data/hotel";

import { ratings } from "@/data/reviews";

import { publicValue } from "@/data/types";

import { getDirection } from "@/i18n/config";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { cn } from "@/lib/utils";

import { Container } from "../components/container";

import { LtrValue } from "../components/ltr-value";

import { FLOATING_SAFE_PADDING_BOTTOM } from "../layout/floating-clearance";

import { useSiteCopy } from "../site-context-hooks";

import { EASE_OUT, useHeroMotion } from "./hero/use-hero-motion";

const SLIDES = [
  { id: "welcome", photoKey: "lounge-1", position: "object-[center_62%]" },
  { id: "rooms", photoKey: "room-triple", position: "object-[center_55%]" },
  { id: "cairo", photoKey: "skyline", position: "object-[center_40%]" },
] as const;

export function HeroSection() {
  const { t: tHero, locale } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tGallery } = useSiteCopy("gallery");
  const reduceMotion = useReducedMotion() ?? false;
  const rtl = getDirection(locale) === "rtl";

  const taglines = {
    welcome: tHero("title"),
    rooms: `${tHero("slides.rooms.line1")} ${tHero("slides.rooms.line2")}`,
    cairo: `${tHero("slides.cairo.line1")} ${tHero("slides.cairo.line2")}`,
  } as const;

  const slides = SLIDES.flatMap((definition) => {
    const photo = photoByKey(definition.photoKey);
    if (!photo) return [];
    return [{ ...definition, photo, tagline: taglines[definition.id] }];
  });

  const google = ratings.find(
    (rating) => rating.platform === "Google" && rating.status === "verified",
  );

  const booking = ratings.find(
    (rating) => rating.platform === "Booking.com" && rating.status === "verified",
  );

  const whatsapp = publicValue(hotel.contact.whatsapp);
  const bookingLink = whatsapp
    ? buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))
    : "/contact";

  const { activeIndex, secondaryReady, slideRefs, photoRefs, slidesRef, railRef, goTo } =
    useHeroMotion(slides.length, reduceMotion, rtl);

  if (slides.length === 0) return null;

  const activeTagline = slides[activeIndex]?.tagline ?? slides[0]!.tagline;

  return (
    <section
      id="home"
      className="relative isolate -mt-header h-[100svh] min-h-[680px] overflow-hidden bg-brand-teal dark:bg-background"
    >
      <div ref={slidesRef} className="absolute inset-0 will-change-transform">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            data-slide={slide.id}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 overflow-hidden",
              index === 0 ? "visible z-[2]" : "invisible z-0",
            )}
          >
            {(index === 0 || secondaryReady) && (
              <img
                ref={(node) => {
                  photoRefs.current[index] = node;
                }}
                {...responsiveImageProps(slide.photo.url, "hero")}
                alt=""
                width="1920"
                height="1080"
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                className={cn(
                  "absolute inset-0 size-full object-cover will-change-transform",
                  slide.position,
                )}
              />
            )}
            <div className="absolute inset-0 bg-linear-to-b from-black/45 via-black/20 to-transparent" />
            <div className="absolute inset-y-0 start-0 w-3/4 bg-linear-to-r from-black/60 to-transparent rtl:bg-linear-to-l" />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[20%] bg-linear-to-b from-transparent via-background/35 via-60% to-background"
      />

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 z-20 pt-header",
          FLOATING_SAFE_PADDING_BOTTOM,
          "md:pb-[calc(8.5rem+env(safe-area-inset-bottom))]",
        )}
      >
        <Container>
          <div className="flex items-end justify-between gap-8">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-white/90 rtl:tracking-normal">
                <span className="h-px w-8 shrink-0 bg-brand-gold" />
                {tHero("eyebrow")}
              </p>
              <h1 className="mt-3 text-balance font-display text-[clamp(2.5rem,8.5vw,5.75rem)] font-semibold uppercase leading-[1.04] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] rtl:leading-[1.3]">
                <span className="block">{tHero("slides.welcome.line1")}</span>
                <span className="block">{tHero("slides.welcome.line2")}</span>
              </h1>
              <div className="mt-3 h-7 md:mt-4 md:h-8">
                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={activeIndex}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: reduceMotion ? 0.01 : 0.45, ease: EASE_OUT },
                    }}
                    exit={{ opacity: 0, transition: { duration: reduceMotion ? 0.01 : 0.2 } }}
                    className="text-base text-white/90 md:text-lg"
                  >
                    {activeTagline}
                  </m.p>
                </AnimatePresence>
              </div>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="w-full rounded-full px-6 shadow-gold sm:w-auto"
                >
                  <a
                    href={bookingLink}
                    target={whatsapp ? "_blank" : undefined}
                    rel={whatsapp ? "noreferrer" : undefined}
                  >
                    {tHero("ctaPrimary")}
                    <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full rounded-full border-white/45 bg-white/10 px-6 text-white backdrop-blur-md hover:bg-white/20 hover:text-white sm:w-auto"
                >
                  <Link to="/rooms">{tHero("ctaSecondary")}</Link>
                </Button>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/90">
                {google && (
                  <span className="inline-flex items-center gap-2">
                    <Star className="size-3.5 fill-brand-gold text-brand-gold" aria-hidden="true" />
                    <LtrValue className="font-semibold text-white">
                      {google.score.toFixed(1)}/{google.outOf}
                    </LtrValue>
                    <span>{tHero("google")}</span>
                    {google.reviewCount !== null && (
                      <span className="text-white/70">
                        {tReviews("reviewCount", { count: google.reviewCount })}
                      </span>
                    )}
                  </span>
                )}
                {booking && (
                  <span className="hidden items-center gap-2 sm:inline-flex">
                    <LtrValue className="font-semibold text-white">
                      {booking.score.toFixed(1)}/{booking.outOf}
                    </LtrValue>
                    <span>{tHero("bookingAward")}</span>
                  </span>
                )}
              </p>
              <div className="mt-5 flex items-center gap-2 md:hidden">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={tGallery(`items.${slide.photo.key}.alt`)}
                    aria-pressed={index === activeIndex}
                    onClick={() => goTo(index)}
                    className={cn(
                      "h-1.5 rounded-full transition-[width,background-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                      index === activeIndex ? "w-7 bg-white" : "w-3 bg-white/45",
                    )}
                  />
                ))}
              </div>
            </div>
            <div
              ref={railRef}
              role="group"
              aria-label={tGallery("title")}
              className="hidden shrink-0 items-center gap-3 will-change-transform md:flex"
            >
              {slides.map((slide, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={tGallery(`items.${slide.photo.key}.alt`)}
                    aria-pressed={isActive}
                    onClick={() => goTo(index)}
                    className={cn(
                      "block size-14 overflow-hidden rounded-full border-2 border-white/80 bg-muted shadow-[0_10px_26px_rgba(0,0,0,0.28)] transition-[opacity,box-shadow] duration-500 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-teal dark:focus-visible:ring-offset-background",
                      isActive
                        ? "opacity-100 ring-2 ring-white/50 ring-offset-2 ring-offset-transparent"
                        : "opacity-70",
                    )}
                  >
                    <img
                      src={photoThumbUrl(slide.photo.url)}
                      alt=""
                      width="144"
                      height="144"
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
