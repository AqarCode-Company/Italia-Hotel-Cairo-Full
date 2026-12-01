import { Link, useRouterState } from "@tanstack/react-router";

import { motion } from "framer-motion";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CookingPot,
  Copy,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { gallery, logo, photoByKey, type GalleryImage, type GalleryKind } from "@/data/gallery";

import { hotel } from "@/data/hotel";

import { featuredReviews, ratings } from "@/data/reviews";

import { publicValue } from "@/data/types";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useHotelSite, useSiteCopy } from "../site-context";

import { Section, useReveal } from "../components/section";

export function HeroSection() {
  const { t: tHero, locale } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tHotel } = useSiteCopy("hotel");
  const reveal = useReveal();
  const revealBadges = useReveal(0.14);
  // Building exterior image rights are unconfirmed; use a confirmed room photo.
  const heroPhoto =
    photoByKey("room-triple") ?? gallery.find((g) => g.kind === "room") ?? gallery[0];
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");
  const booking = ratings.find((r) => r.platform === "Booking.com" && r.status === "verified");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const bookingLink = whatsapp
    ? buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))
    : "/contact";

  if (!heroPhoto) return null;
  return (
    <section
      id="home"
      className="relative isolate min-h-dvh bg-brand-teal -mt-header flex items-center overflow-hidden pt-header"
    >
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        src={heroPhoto.url}
        alt={tGallery(`items.${heroPhoto.key}.alt`)}
        width="1920"
        height="1080"
        fetchPriority="high"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/55 via-black/35 to-black/65 md:bg-linear-to-r md:from-black/75 md:via-black/40 md:to-black/25" />
      <div className="mx-auto w-full max-w-6xl grid items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,1.05fr)_minmax(18rem,0.65fr)] md:py-28 lg:px-0">
        <motion.div {...reveal} className="max-w-2xl text-hero-foreground">
          <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-hero-muted">
            <span className="h-px w-8 bg-brand-gold" />
            {tHero("eyebrow")}
          </p>
          <h1 className="font-display max-w-xl text-5xl font-semibold leading-[0.98] md:text-7xl">
            {tHero("title")}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-hero-muted md:text-lg">
            {tHotel("summary")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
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
              className="rounded-full border-hero-foreground/50 bg-background/10 px-6 text-hero-foreground hover:bg-background/20 hover:text-hero-foreground"
            >
              <Link to="/rooms">{tHero("ctaSecondary")}</Link>
            </Button>
          </div>
        </motion.div>
        <motion.div
          {...revealBadges}
          className="mt-10 flex flex-wrap gap-3 md:mt-0 md:justify-end md:self-end"
        >
          {google && (
            <div className="min-w-44 rounded-xl border border-hero-foreground/30 bg-hero-foreground/14 px-5 py-4 text-hero-foreground shadow-soft backdrop-blur-lg backdrop-saturate-150 transition-transform duration-300 hover:-translate-y-1">
              <div className="flex items-center gap-2 text-brand-gold">
                <Star className="size-4 fill-current" aria-hidden="true" />
                <span className="text-xl font-semibold">
                  {google.score.toFixed(1)}
                  <span className="text-sm">/{google.outOf}</span>
                </span>
              </div>
              <p className="mt-1 text-xs text-hero-muted">{tHero("google")}</p>
              {google.reviewCount !== null && (
                <p className="mt-1 text-xs text-hero-muted">
                  {tReviews("reviewCount", { total: google.reviewCount })}
                </p>
              )}
            </div>
          )}
          {booking && (
            <div className="min-w-44 rounded-xl border border-hero-foreground/30 bg-hero-foreground/14 px-5 py-4 text-hero-foreground shadow-soft backdrop-blur-lg backdrop-saturate-150 transition-transform duration-300 hover:-translate-y-1">
              <p className="font-display text-3xl font-semibold text-brand-gold">
                {booking.score.toFixed(1)}
                <span className="text-base">/{booking.outOf}</span>
              </p>
              <p className="mt-1 text-xs text-hero-muted">{tHero("bookingAward")}</p>
            </div>
          )}
        </motion.div>
      </div>
      <Link
        to="/rooms"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-center text-xs text-hero-muted md:flex"
        aria-label={tHero("scroll")}
      >
        <span>{tHero("scroll")}</span>
        <ArrowDown className="size-4 animate-bounce" aria-hidden="true" />
      </Link>
    </section>
  );
}
