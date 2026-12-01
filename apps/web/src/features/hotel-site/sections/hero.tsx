import { useCallback, useEffect, useRef, useState } from "react";

import { Link } from "@tanstack/react-router";

import { AnimatePresence, m, useReducedMotion } from "framer-motion";

import { ArrowDown, ArrowRight, Star } from "lucide-react";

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
import {
  FLOATING_SAFE_PADDING_BOTTOM,
  HERO_SCROLL_PILL_BOTTOM,
} from "../layout/floating-clearance";
import { useSiteCopy } from "../site-context";

const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];
const WIPE_MS = 1250;
const SLIDE_MS = 5200;

const SLIDES = [
  { id: "welcome", photoKey: "lounge-1", position: "object-[center_62%]" },
  { id: "rooms", photoKey: "room-triple", position: "object-[center_55%]" },
  { id: "cairo", photoKey: "skyline", position: "object-[center_40%]" },
] as const;

function wipeMask(progress: number, rtl: boolean): string {
  const hidden = (progress * 135 - 35).toFixed(2);
  const edge = (progress * 135).toFixed(2);
  const middle = ((Number(hidden) + Number(edge)) / 2).toFixed(2);
  const direction = rtl ? "to right" : "to left";
  return `linear-gradient(${direction}, #000 ${hidden}%, rgba(0, 0, 0, 0.6) ${middle}%, transparent ${edge}%)`;
}

export function HeroSection() {
  const { t: tHero, locale } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tHotel } = useSiteCopy("hotel");
  const { t: tRooms } = useSiteCopy("rooms");
  const { t: tLocation } = useSiteCopy("location");
  const { t: tHome } = useSiteCopy("home");
  const reduceMotion = useReducedMotion() ?? false;
  const rtl = getDirection(locale) === "rtl";

  const slides = SLIDES.flatMap((definition) => {
    const photo = photoByKey(definition.photoKey);
    if (!photo) return [];
    const caption =
      definition.id === "welcome"
        ? { title: hotel.name, body: tHero("title") }
        : definition.id === "rooms"
          ? { title: tRooms("title"), body: tRooms("subtitle") }
          : { title: tLocation("title"), body: tHome("locationTeaser") };
    const titles =
      definition.id === "welcome"
        ? [tHero("slides.welcome.line1"), tHero("slides.welcome.line2")]
        : definition.id === "rooms"
          ? [tHero("slides.rooms.line1"), tHero("slides.rooms.line2")]
          : [tHero("slides.cairo.line1"), tHero("slides.cairo.line2")];
    return [{ ...definition, photo, caption, titles }];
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

  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [secondaryReady, setSecondaryReady] = useState(false);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const photoRefs = useRef<Array<HTMLImageElement | null>>([]);
  const slidesRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const currentRef = useRef(0);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const burstRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const goRef = useRef<(index: number) => void>(() => {});

  const stopBurst = useCallback(() => {
    if (burstRef.current !== null) window.cancelAnimationFrame(burstRef.current);
    burstRef.current = null;
  }, []);

  const clearSchedule = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const startKenBurns = useCallback(
    (index: number) => {
      stopBurst();
      const photo = photoRefs.current[index];
      if (!photo || reduceMotion || document.hidden) return;
      const started = performance.now();
      const tick = (now: number) => {
        if (currentRef.current !== index || busyRef.current || document.hidden) {
          burstRef.current = null;
          return;
        }
        const seconds = Math.min((now - started) / 1000, 12);
        const pointer = pointerRef.current;
        photo.style.transform = `scale(${1.04 + seconds * 0.0035}) translate(${pointer.x * -0.6}%, ${pointer.y * -0.5}%)`;
        burstRef.current = window.requestAnimationFrame(tick);
      };
      burstRef.current = window.requestAnimationFrame(tick);
    },
    [reduceMotion, stopBurst],
  );

  const schedule = useCallback(() => {
    clearSchedule();
    if (reduceMotion || slides.length < 2) return;
    timerRef.current = window.setTimeout(() => {
      goRef.current((currentRef.current + 1) % slides.length);
    }, SLIDE_MS);
  }, [clearSchedule, reduceMotion, slides.length]);

  const goTo = useCallback(
    (next: number) => {
      setSecondaryReady(true);
      if (busyRef.current || next === currentRef.current) return;
      const current = currentRef.current;
      const incoming = slideRefs.current[next];
      const outgoing = slideRefs.current[current];
      const incomingPhoto = photoRefs.current[next];
      const outgoingPhoto = photoRefs.current[current];
      if (!incoming || !outgoing || !incomingPhoto || !outgoingPhoto) return;

      busyRef.current = true;
      clearSchedule();
      stopBurst();
      setActiveIndex(next);

      slideRefs.current.forEach((slide, index) => {
        if (!slide || index === current || index === next) return;
        slide.style.visibility = "hidden";
        slide.style.zIndex = "0";
      });
      incoming.style.visibility = "visible";
      incoming.style.zIndex = "3";
      outgoing.style.zIndex = "2";

      const finish = () => {
        incoming.style.maskImage = "none";
        incoming.style.webkitMaskImage = "none";
        outgoing.style.visibility = "hidden";
        outgoing.style.zIndex = "0";
        outgoing.style.maskImage = "none";
        outgoing.style.webkitMaskImage = "none";
        incoming.style.zIndex = "2";
        outgoingPhoto.style.transform = "";
        incomingPhoto.style.transform = "";
        currentRef.current = next;
        busyRef.current = false;
        startKenBurns(next);
        schedule();
      };

      if (reduceMotion) {
        incoming.style.maskImage = "none";
        incoming.style.webkitMaskImage = "none";
        finish();
        return;
      }

      incoming.style.maskImage = wipeMask(0, rtl);
      incoming.style.webkitMaskImage = wipeMask(0, rtl);
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / WIPE_MS);
        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        const mask = wipeMask(eased, rtl);
        incoming.style.maskImage = mask;
        incoming.style.webkitMaskImage = mask;
        incomingPhoto.style.transform = `scale(${1.12 - 0.08 * eased}) translateX(${(1 - eased) * 2}%)`;
        outgoingPhoto.style.transform = `scale(${1.04 + 0.05 * eased}) translateX(${-eased * 2}%)`;
        if (progress < 1) window.requestAnimationFrame(tick);
        else finish();
      };
      window.requestAnimationFrame(tick);
    },
    [clearSchedule, reduceMotion, rtl, schedule, startKenBurns, stopBurst],
  );

  useEffect(() => {
    goRef.current = goTo;
  }, [goTo]);

  useEffect(() => {
    setMounted(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setSecondaryReady(true), { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setSecondaryReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const intro = window.setTimeout(() => {
      startKenBurns(0);
      schedule();
    }, 250);
    const onVisibilityChange = () => {
      if (document.hidden) {
        clearSchedule();
        stopBurst();
      } else {
        startKenBurns(currentRef.current);
        schedule();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(intro);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearSchedule();
      stopBurst();
    };
  }, [clearSchedule, reduceMotion, schedule, startKenBurns, stopBurst]);

  useEffect(() => {
    if (reduceMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const height = window.innerHeight;
      if (slidesRef.current) {
        slidesRef.current.style.transform = `translateY(${y * 0.42}px)`;
      }
      if (railRef.current) {
        railRef.current.style.transform = `translateY(${y * 0.2}px)`;
        railRef.current.style.opacity = Math.max(0, 1 - y / (height * 0.5)).toFixed(3);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  if (slides.length === 0) return null;

  const captionHidden = rtl ? "inset(-20% 0% -20% 100%)" : "inset(-20% 100% -20% 0%)";
  const captionShown = rtl ? "inset(-20% 0% -20% -300%)" : "inset(-20% -300% -20% 0%)";

  return (
    <section
      id="home"
      className="relative isolate -mt-header h-[100svh] min-h-[680px] overflow-hidden bg-brand-teal"
    >
      <div ref={slidesRef} className="absolute inset-0 will-change-transform">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            ref={(node) => {
              slideRefs.current[index] = node;
            }}
            data-slide={slide.id}
            aria-hidden={index !== activeIndex}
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
                alt={tGallery(`items.${slide.photo.key}.alt`)}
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
            <div className="absolute inset-y-0 start-0 w-3/4 bg-linear-to-r from-black/55 to-transparent rtl:bg-linear-to-l" />
            <div className="absolute inset-x-0 top-1/2 z-10 -translate-y-1/2">
              <Container>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-eyebrow text-white/85 rtl:tracking-normal">
                  <span className="h-px w-8 bg-brand-gold" />
                  {tHero("eyebrow")}
                </p>
                <h1 className="mt-4 max-w-[82vw] font-display text-[clamp(2.85rem,10.4vw,9.5rem)] font-semibold uppercase leading-[1.08] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] rtl:leading-[1.32] md:max-w-[58vw] md:text-[clamp(3.5rem,8.1vw,7.5rem)]">
                  {slide.titles.map((line, lineIndex) => (
                    <span
                      key={lineIndex}
                      className="block overflow-hidden pb-[0.24em] pt-[0.12em] rtl:-mt-[0.16em] rtl:pt-[0.3em]"
                    >
                      {line.split(" ").map((word, wordIndex, words) => (
                        <m.span
                          key={`${lineIndex}-${wordIndex}`}
                          className="inline-block align-top"
                          initial={mounted && !reduceMotion && index > 0 ? { y: "120%" } : false}
                          animate={{ y: 0 }}
                          transition={{
                            duration: reduceMotion ? 0.01 : 1.15,
                            delay: reduceMotion ? 0 : 0.3 + (lineIndex * 2 + wordIndex) * 0.09,
                            ease: EASE_OUT,
                          }}
                        >
                          {word}
                          {wordIndex < words.length - 1 ? "\u00a0" : ""}
                        </m.span>
                      ))}
                    </span>
                  ))}
                </h1>
              </Container>
            </div>
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[32%] bg-linear-to-b from-transparent via-background/35 via-60% to-background"
      />

      <div className={cn("absolute inset-x-0 bottom-0 z-20", FLOATING_SAFE_PADDING_BOTTOM)}>
        <Container>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-full px-6 shadow-gold">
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
              className="rounded-full border-white/45 bg-white/10 px-6 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
            >
              <Link to="/rooms">{tHero("ctaSecondary")}</Link>
            </Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {google && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs text-white/85 backdrop-blur-md">
                <Star className="size-3.5 fill-brand-gold text-brand-gold" aria-hidden="true" />
                <LtrValue className="font-semibold text-white">
                  {google.score.toFixed(1)}/{google.outOf}
                </LtrValue>
                <span>{tHero("google")}</span>
                {google.reviewCount !== null && (
                  <span className="text-white/60">
                    {tReviews("reviewCount", { count: google.reviewCount })}
                  </span>
                )}
              </div>
            )}
            {booking && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs text-white/85 backdrop-blur-md">
                <LtrValue className="font-semibold text-white">
                  {booking.score.toFixed(1)}/{booking.outOf}
                </LtrValue>
                <span className="hidden sm:inline">{tHero("bookingAward")}</span>
              </div>
            )}
          </div>
        </Container>
      </div>

      <div
        ref={railRef}
        role="group"
        aria-label={tGallery("title")}
        className="absolute end-4 top-28 z-20 flex flex-col items-end gap-3 will-change-transform sm:end-6 sm:gap-4 md:top-32 lg:end-[5vw]"
      >
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div key={slide.id} className="relative flex items-center justify-end">
              {isActive && (
                <div className="pointer-events-none absolute end-[calc(100%_+_2.5rem)] top-1/2 hidden w-[clamp(10rem,18vw,16rem)] -translate-y-1/2 sm:block">
                  <AnimatePresence mode="wait">
                    <m.div
                      key={slide.id}
                      initial={{ clipPath: captionHidden, opacity: 0 }}
                      animate={{ clipPath: captionShown, opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.35, ease: EASE_OUT } }}
                      transition={{ duration: 0.9, ease: EASE_OUT }}
                      className="relative text-end"
                    >
                      <m.span
                        aria-hidden="true"
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.6, ease: EASE_OUT }}
                        className="absolute end-0 top-0 h-full w-[3px] origin-top rounded-full bg-white/90"
                      />
                      <div className="pe-4">
                        <p className="font-display text-xl leading-tight text-white md:text-2xl">
                          {slide.caption.title}
                        </p>
                        <p className="mt-2 text-xs leading-5 text-white/80">{slide.caption.body}</p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute start-full top-1/2 h-[3px] w-10 -translate-y-1/2 bg-white/90"
                      />
                    </m.div>
                  </AnimatePresence>
                </div>
              )}
              <m.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  delay: reduceMotion ? 0 : 0.35 + index * 0.14,
                  duration: reduceMotion ? 0.01 : 0.9,
                  ease: EASE_OUT,
                }}
                className="relative rounded-full"
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 rounded-full border border-white/40 sm:-inset-3"
                  />
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 hidden rounded-full border border-white/25 sm:block md:-inset-6"
                  />
                )}
                <button
                  type="button"
                  aria-label={tGallery(`items.${slide.photo.key}.alt`)}
                  aria-pressed={isActive}
                  onClick={() => goTo(index)}
                  className={cn(
                    "block overflow-hidden rounded-full border-[3px] border-white/90 bg-muted shadow-[0_10px_26px_rgba(0,0,0,0.28)] transition-[width,height,transform] duration-700 ease-out hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-teal",
                    isActive
                      ? "size-20 sm:size-24 md:size-28 lg:size-36"
                      : "size-10 opacity-80 hover:opacity-100 sm:size-12 md:size-14 lg:size-16",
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
              </m.div>
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 z-20 hidden md:block",
          HERO_SCROLL_PILL_BOTTOM,
        )}
      >
        <Container>
          <Link
            to="/rooms"
            aria-label={tHero("scroll")}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/85 px-4 py-2 text-xs font-medium uppercase tracking-eyebrow text-foreground/85 shadow-soft backdrop-blur-md transition-colors hover:bg-background hover:text-foreground rtl:tracking-normal"
          >
            {tHero("scroll")}
            <ArrowDown className="size-3.5" aria-hidden="true" />
          </Link>
        </Container>
      </div>
    </section>
  );
}
