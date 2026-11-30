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

import { Badge } from "@/components/ui/badge";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { gallery, logo, photoByKey, type GalleryImage, type GalleryKind } from "@/data/gallery";

import { hotel } from "@/data/hotel";

import { featuredReviews, ratings } from "@/data/reviews";

import { publicValue } from "@/data/types";

import { getConfirmedAmenities } from "@/data/amenities";

import { getPublishedRooms } from "@/lib/published";
import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useHotelSite, useSiteCopy } from "../site-context";

import { EditorialPhoto } from "../components/editorial-photo";

import { Section, useReveal } from "../components/section";

import { SectionHeading } from "../components/section-heading";

const iconByName = {
  Wifi,
  Clock3,
  ShieldCheck,
  Snowflake,
  Tv,
  Bath,
  Coffee,
  UtensilsCrossed,
  CookingPot,
  Car,
  Briefcase,
  Shirt,
  Banknote,
} as const;

export function HomeOverview() {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const rooms = getPublishedRooms().slice(0, 2);
  const highlights = getConfirmedAmenities().slice(0, 6);
  const reviews = featuredReviews.filter((r) => r.rating.status === "verified").slice(0, 2);
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");
  const booking = ratings.find((r) => r.platform === "Booking.com" && r.status === "verified");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const facts = [
    { icon: Clock3, label: locale === "ar" ? "استقبال 24 ساعة" : "24-hour front desk" },
    { icon: Wifi, label: locale === "ar" ? "واي فاي مجاني" : "Free Wi-Fi" },
    { icon: Snowflake, label: locale === "ar" ? "تكييف" : "Air conditioning" },
    { icon: MapPin, label: locale === "ar" ? "وسط البلد، القاهرة" : "Downtown Cairo" },
    ...(google ? [{ icon: Star, label: `${google.score.toFixed(1)}/5 Google` }] : []),
  ];
  const storyPhotos = [
    { key: "room-1", caption: { en: "Comfortable guest rooms", ar: "غرف نزلاء مريحة" } },
    { key: "facilities-1", caption: { en: "Hotel facilities", ar: "مرافق الفندق" } },
    { key: "skyline", caption: { en: "Downtown Cairo nearby", ar: "قريب من وسط البلد" } },
  ];

  return (
    <>
      <Section aria-labelledby="welcome-title">
        <motion.div {...reveal} className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
            {t("home.eyebrow")}
          </p>
          <h2
            id="welcome-title"
            className="font-display text-4xl font-semibold leading-tight md:text-5xl"
          >
            {hotel.name}
          </h2>
          <p className="mx-auto mt-5 max-w-prose text-sm leading-7 text-muted-foreground md:text-base">
            {hotel.summary[locale]}
          </p>
        </motion.div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-4 shadow-soft"
            >
              <fact.icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
              <span className="text-sm font-medium">{fact.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {storyPhotos.map((item) => {
            const photo = photoByKey(item.key);
            if (!photo) return null;
            return (
              <figure key={item.key} className="overflow-hidden rounded-xl bg-muted shadow-soft">
                <img
                  src={photo.url}
                  alt={photo.alt[locale]}
                  width="1200"
                  height="800"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                  {item.caption[locale]}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow={t("sections.rooms.eyebrow")}
          title={t("home.featuredRooms")}
          subtitle={t("sections.rooms.subtitle")}
        />
        <div className="grid gap-5 md:grid-cols-2">
          {rooms.map((room) => (
            <Card key={room.id} className="overflow-hidden border-border/80 shadow-soft">
              <EditorialPhoto
                imageKey={room.photoKeys[0] ?? "room-1"}
                imgClassName="aspect-[4/3] w-full object-cover"
              />
              <CardHeader>
                <CardTitle className="font-display text-3xl">{room.name[locale]}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {[
                    publicValue(room.sizeM2) ? `${publicValue(room.sizeM2)} m²` : null,
                    publicValue(room.beds)?.[locale],
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {room.features
                  .filter((f) => f.status === "verified")
                  .slice(0, 3)
                  .map((f, i) => (
                    <Badge key={i} variant="secondary">
                      {f.value[locale]}
                    </Badge>
                  ))}
              </CardContent>
              <CardFooter className="justify-between gap-3 border-t border-border/70 pt-4">
                <span className="text-sm font-medium text-primary">{t("room.priceOnRequest")}</span>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/rooms/$slug" params={{ slug: room.id }}>
                    {t("common.readMore")}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow={t("sections.amenities.eyebrow")}
          title={t("home.amenitiesTeaser")}
          subtitle={t("sections.amenities.subtitle")}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((amenity) => {
            const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
            return (
              <div
                key={amenity.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-soft"
              >
                <Icon className="size-5 text-brand-gold" aria-hidden="true" />
                <span className="text-sm font-medium">{amenity.label[locale]}</span>
              </div>
            );
          })}
        </div>
      </Section>

      <Section muted>
        <SectionHeading
          eyebrow={t("sections.reviews.eyebrow")}
          title={t("home.reviewsTeaser")}
          subtitle={t("sections.reviews.subtitle")}
        />
        <div className="mb-8 flex flex-wrap justify-center gap-4">
          {google && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <p className="font-display text-2xl text-brand-gold">{google.score.toFixed(1)}/5</p>
              <p className="text-xs text-muted-foreground">
                Google · {t("reviews.reviewCount", { count: google.reviewCount ?? 0 })}
              </p>
            </div>
          )}
          {booking && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <p className="font-display text-2xl text-brand-gold">{booking.score.toFixed(1)}/10</p>
              <p className="text-xs text-muted-foreground">Booking.com · {booking.note}</p>
            </div>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((review, i) => (
            <Card key={i} className="shadow-soft">
              <CardContent className="p-6">
                <p className="text-sm leading-7 text-muted-foreground">“{review.quote[locale]}”</p>
                <p className="mt-4 text-xs font-medium text-primary">
                  {review.platform} · {review.date}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("sections.location.eyebrow")}
            </p>
            <h2 className="font-display text-4xl font-semibold md:text-5xl">
              {t("home.locationTeaser")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              {hotel.address.localized[locale]}
            </p>
            <ul className="mt-6 space-y-3">
              {hotel.nearby.slice(0, 3).map((place) => (
                <li key={place.name.en} className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                  <span>
                    {place.name[locale]} —{" "}
                    {place.distance.status === "verified"
                      ? place.distance.value
                      : t("common.unknown")}
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="mt-6 rounded-full">
              <Link to="/location">
                {t("home.explore")}
                <ArrowRight className="rtl-flip" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <EditorialPhoto
            imageKey="skyline"
            className="overflow-hidden rounded-xl shadow-soft"
            imgClassName="aspect-[4/3] w-full object-cover"
          />
        </div>
      </Section>

      <section className="bg-secondary py-14 text-secondary-foreground md:py-20">
        <div className="hotel-container px-4 text-center sm:px-6 lg:px-0">
          <h2 className="font-display text-4xl font-semibold md:text-5xl">{t("home.finalCta")}</h2>
          <p className="mx-auto mt-4 max-w-prose text-sm leading-7 text-secondary-foreground/80">
            {t("home.finalCtaBody")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full px-6">
              <a
                href={
                  whatsapp ? buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill")) : "/contact"
                }
                target={whatsapp ? "_blank" : undefined}
                rel={whatsapp ? "noreferrer" : undefined}
              >
                {t("hero.ctaPrimary")}
              </a>
            </Button>
            {hotel.contact.landline && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-secondary-foreground/30 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
              >
                <a href={`tel:${hotel.contact.landline.value}`}>{t("booking.callUs")}</a>
              </Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
