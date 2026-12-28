import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MapPin, MessageCircle, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { heroBackdrop, heroRoom, photoByKey, photoThumbUrl } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { ratings } from "@/data/reviews";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { LtrValue } from "../components/ltr-value";
import { useMotionTiming } from "../components/use-reveal";
import { buildFooterSocials } from "../layout/footer-config";
import { useSiteCopy } from "../site-context-hooks";

const THUMB_KEYS = ["triple", "lounge", "breakfast"] as const;
const CARD_CLASS =
  "flex flex-1 flex-col gap-2 rounded-3xl bg-muted p-4 transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-38 lg:flex-none lg:items-center lg:bg-background lg:p-3 lg:text-center";

export function HeroSection() {
  const { t: tHero } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tFooter } = useSiteCopy("footer");
  const reduceMotion = useReducedMotion() ?? false;
  const timing = useMotionTiming();

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const backdropScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  const google = ratings.find(
    (rating) => rating.platform === "Google" && rating.status === "verified",
  );
  const roomCount = publicValue(hotel.numberOfRooms);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const bookingLink = whatsapp
    ? buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))
    : "/contact";
  const socials = buildFooterSocials(tBooking("whatsapp.prefix")).filter((entry) => entry.href);
  const thumbs = THUMB_KEYS.flatMap((key) => photoByKey(key) ?? []);
  const roomPhoto = photoByKey("double-two-beds");

  // One load sequence: the two words part, then the room rises between them.
  const enter = (delay: number, from: { x?: number; y?: string | number }) => ({
    initial: { opacity: 0, ...from },
    animate: { opacity: 1, x: 0, y: 0 },
    transition: timing(0.9, delay),
  });

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative -mt-header bg-brand-teal/30 p-2 sm:p-3 lg:p-5"
    >
      <div className="relative flex flex-col overflow-hidden rounded-4xl bg-background px-3 pb-5 pt-18 sm:px-5 md:h-[calc(100svh-1.5rem)] md:max-h-[min(72rem,100vw)] md:min-h-176 lg:h-[calc(100svh-2.5rem)] lg:rounded-[2.75rem] lg:px-10 lg:pb-8">
        <p className="flex items-center gap-1.5 px-1 text-xs text-muted-foreground lg:text-sm">
          <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          {tHero("eyebrow")}
        </p>

        <div className="@container relative">
          <h1>
            <span className="sr-only">{tHero("slides.welcome.line1")} </span>
            <span className="flex justify-between font-body text-[14.5cqw] font-normal leading-[1.15] tracking-[-0.06em] rtl:font-medium rtl:tracking-normal">
              {tHero("slides.welcome.line2")
                .split(" ")
                .map((word, index) => (
                  <m.span key={word} {...enter(0, { x: index === 0 ? 60 : -60 })}>
                    {index > 0 && " "}
                    {word}
                  </m.span>
                ))}
            </span>
          </h1>
        </div>

        <div className="mb-3 flex items-center gap-2 md:mb-4">
          {socials.map(({ id, href, Icon }) => (
            <a
              key={id}
              href={href ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-label={tFooter(id)}
              className="grid size-10 place-items-center rounded-full bg-muted transition-colors hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon />
            </a>
          ))}
          <a
            href="#gallery"
            aria-label={tGallery("title")}
            className="group ms-1 flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:ms-6"
          >
            {thumbs.map((photo, index) => (
              <img
                key={photo.key}
                src={photoThumbUrl(photo.url)}
                alt=""
                width="64"
                height="40"
                className={cn(
                  "h-10 rounded-full border-2 border-background object-cover transition-[margin] duration-300",
                  index === 0 ? "w-16" : "-ms-3 w-10 group-hover:ms-0",
                )}
              />
            ))}
          </a>
        </div>

        <div className="relative isolate h-80 shrink-0 sm:h-96 md:h-auto md:min-h-0 md:flex-1">
          {/* The city drifts closer on scroll while the room stays still, which gives the scene depth. */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl lg:rounded-[2.25rem]">
            <m.img
              src={heroBackdrop.src}
              srcSet={heroBackdrop.srcSet}
              sizes={heroBackdrop.sizes}
              width={heroBackdrop.width}
              height={heroBackdrop.height}
              alt=""
              className="size-full object-cover object-[50%_55%]"
              style={reduceMotion ? {} : { scale: backdropScale }}
            />
          </div>
          {/* Taller than the panel: the walls rise over the title, the floor stays inside. */}
          <div className="pointer-events-none absolute inset-x-0 -top-[28%] md:-top-[5%] lg:-top-[31%] bottom-0 overflow-hidden rounded-b-3xl lg:rounded-b-[2.25rem]">
            <m.img
              src={heroRoom.src}
              srcSet={heroRoom.srcSet}
              sizes={heroRoom.sizes}
              width={heroRoom.width}
              height={heroRoom.height}
              alt={tGallery("items.double-balcony.alt")}
              fetchPriority="high"
              className="size-full object-contain object-bottom lg:h-[130%] lg:object-top"
              {...enter(0.25, { y: "14%" })}
            />
          </div>

          <p className="absolute start-5 top-5 hidden max-w-52 rounded-3xl bg-background px-5 py-3.5 text-sm font-medium leading-6 lg:block">
            {tHero("title")}
          </p>

          <div className="absolute inset-x-0 bottom-0 mx-auto flex h-16 w-72 items-end justify-center md:h-18 md:w-88">
            <svg
              viewBox="0 0 352 72"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 size-full fill-background"
            >
              <path d="M0 72C16 72 24 66 32 54L56 18C64 6 72 0 88 0H264C280 0 288 6 296 18L320 54C328 66 336 72 352 72Z" />
            </svg>
            <Button asChild size="lg" className="relative h-12 rounded-full px-6">
              <a
                href={bookingLink}
                target={whatsapp ? "_blank" : undefined}
                rel={whatsapp ? "noreferrer" : undefined}
              >
                <MessageCircle aria-hidden="true" />
                {tHero("ctaPrimary")}
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-4 flex gap-3 lg:absolute lg:bottom-18 lg:end-20 lg:mt-0 lg:items-end">
          {google && (
            <Link to="/reviews" className={CARD_CLASS}>
              <span className="flex items-center gap-1.5 text-3xl lg:text-4xl">
                <LtrValue>{google.score.toFixed(1)}</LtrValue>
                <Star className="size-4 fill-brand-gold text-brand-gold" aria-hidden="true" />
              </span>
              <span className="text-xs leading-5 text-muted-foreground">
                {tHero("google")}
                {google.reviewCount !== null && (
                  <span className="block">
                    {tReviews("reviewCount", { count: google.reviewCount })}
                  </span>
                )}
              </span>
            </Link>
          )}
          {roomCount !== null && roomPhoto && (
            <Link to="/rooms" className={cn(CARD_CLASS, "group")}>
              <img
                src={photoThumbUrl(roomPhoto.url)}
                alt=""
                width="128"
                height="96"
                className="hidden h-24 w-full rounded-2xl object-cover lg:[@media(min-height:48rem)]:block"
              />
              <span className="text-3xl lg:text-4xl">{roomCount}</span>
              <span className="text-xs leading-5 text-muted-foreground">{tHero("roomsCount")}</span>
              <span className="hidden size-9 place-items-center rounded-full bg-foreground text-background lg:grid">
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
