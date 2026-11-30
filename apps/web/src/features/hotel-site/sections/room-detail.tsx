import { useCallback, useEffect, useState, type FormEvent } from "react";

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

import { type Room } from "@/data/rooms";

import { publicValue } from "@/data/types";

import { getPublishedRooms } from "@/lib/published";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { Section, useReveal } from "../components/section";

export function RoomDetailSection({ room }: { room: Room }) {
  const { t, locale } = useSiteCopy();
  const reveal = useReveal();
  const [activePhoto, setActivePhoto] = useState(0);
  const photos = room.photoKeys
    .map((key) => photoByKey(key))
    .filter((photo): photo is GalleryImage => Boolean(photo));
  const size = publicValue(room.sizeM2);
  const sleeps = publicValue(room.sleeps);
  const beds = publicValue(room.beds);
  const features = room.features.filter((feature) => feature.status === "verified");
  const others = getPublishedRooms()
    .filter((item) => item.id !== room.id)
    .slice(0, 2);
  const mainPhoto = photos[activePhoto] ?? photos[0];

  return (
    <motion.article {...reveal} className="py-14 md:py-20 lg:py-24">
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <nav
          aria-label={t("aria.mainNavigation")}
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:text-primary">
            {t("nav.home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/rooms" className="hover:text-primary">
            {t("nav.rooms")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{room.name[locale]}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            {mainPhoto && (
              <div className="overflow-hidden rounded-2xl bg-muted shadow-soft">
                <img
                  src={mainPhoto.url}
                  alt={mainPhoto.alt[locale]}
                  width="1280"
                  height="960"
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}
            {photos.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((photo, index) => (
                  <button
                    key={photo.key}
                    type="button"
                    onClick={() => setActivePhoto(index)}
                    className={cn(
                      "overflow-hidden rounded-lg border-2",
                      index === activePhoto ? "border-primary" : "border-transparent",
                    )}
                    aria-label={photo.alt[locale]}
                  >
                    <img
                      src={photo.url}
                      alt=""
                      width="320"
                      height="240"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="h-fit rounded-2xl border border-border bg-card p-7 shadow-lift md:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-gold">
              {t("room.roomDetails")}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">
              {room.name[locale]}
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{t("room.detailsTitle")}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {size !== null && size !== undefined && (
                <Badge variant="outline" className="rounded-full">
                  {t("room.size", { size })}
                </Badge>
              )}
              {sleeps !== null && sleeps !== undefined && (
                <Badge variant="outline" className="rounded-full">
                  {t("room.sleeps", { count: sleeps })}
                </Badge>
              )}
            </div>
            {beds && (
              <p className="mt-6 text-sm text-muted-foreground">
                {t("room.bedDetails")}: {beds[locale]}
              </p>
            )}
            <h2 className="mt-8 text-sm font-semibold">{t("room.features")}</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {features.map((feature, index) => (
                <li key={`${room.id}-detail-feature-${index}`} className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                  {feature.value[locale]}
                </li>
              ))}
            </ul>
            <p className="mt-8 font-semibold text-primary">{t("room.priceOnRequest")}</p>
            <Button asChild size="lg" className="mt-5 w-full rounded-full shadow-gold">
              <Link to="/contact" search={{ room: room.id }}>
                {t("room.ask")}
                <ArrowRight className="rtl-flip" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="mt-3 w-full rounded-full">
              <Link to="/rooms">{t("room.backToRooms")}</Link>
            </Button>
          </div>
        </div>

        {others.length > 0 && (
          <section className="mt-16" aria-labelledby="other-rooms-title">
            <h2 id="other-rooms-title" className="font-display text-3xl font-semibold">
              {t("sections.rooms.title")}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {others.map((other) => {
                const photo = photoByKey(other.photoKeys[0] ?? "");
                return (
                  <Card key={other.id} className="overflow-hidden shadow-soft">
                    {photo && (
                      <img
                        src={photo.url}
                        alt={photo.alt[locale]}
                        width="960"
                        height="720"
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                    <CardHeader>
                      <CardTitle className="font-display text-2xl">{other.name[locale]}</CardTitle>
                    </CardHeader>
                    <CardFooter>
                      <Button asChild variant="outline" className="rounded-full">
                        <Link to="/rooms/$slug" params={{ slug: other.id }}>
                          {t("common.readMore")}
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </motion.article>
  );
}
