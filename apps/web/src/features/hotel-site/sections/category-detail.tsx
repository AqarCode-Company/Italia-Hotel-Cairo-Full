import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { photoByKey, type GalleryImage } from "@/data/gallery";
import { rooms } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { getCategoryById, roomUnits, type CategoryId } from "@/data/room-categories";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";
import { Section } from "../components/section";
import { UnitCard } from "../components/unit-card";
import { SkeletonImage } from "../components/skeleton-image";
import { eyebrow, photoSurface, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

interface Props {
  categoryId: CategoryId;
}

export function CategoryDetailSection({ categoryId }: Props) {
  const { t: tRoom } = useSiteCopy("room");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { money, priceForPlan } = useRoomPrice(locale);
  const [activePhoto, setActivePhoto] = useState(0);

  const category = getCategoryById(categoryId);
  if (!category) return null;

  const specSourceRoom = rooms.find((r) => r.id === category.specSourceRoomId);
  const categoryUnits = roomUnits.filter((u) => u.categoryId === categoryId);

  const photos = category.photoKeys
    .map((key) => photoByKey(key))
    .filter((p): p is GalleryImage => Boolean(p));
  const mainPhoto = photos[activePhoto] ?? photos[0];

  const size = specSourceRoom ? publicValue(specSourceRoom.sizeM2) : undefined;
  const sleeps = specSourceRoom ? publicValue(specSourceRoom.sleeps) : undefined;
  const features = specSourceRoom
    ? specSourceRoom.features.filter((f) => f.status === "verified")
    : [];

  const price = priceForPlan(category.ratePlanId);
  const categoryNameKey = `rates.${categoryId}` as `rates.${CategoryId}`;

  return (
    <Section standalone>
      {/* Breadcrumb */}
      <nav
        aria-label={tA11y("breadcrumb")}
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
      >
        <Link to="/" className="inline-flex min-h-6 items-center hover:text-primary">
          {tNav("home")}
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/rooms" className="inline-flex min-h-6 items-center hover:text-primary">
          {tNav("rooms")}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-foreground">
          {tRooms(categoryNameKey)}
        </span>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        {/* Photo gallery */}
        <div>
          {mainPhoto && (
            <div className={cn(photoSurface, "aspect-[4/3]")}>
              <SkeletonImage
                url={mainPhoto.url}
                usage="roomGallery"
                alt={tGallery(`items.${mainPhoto.key}.alt`)}
                width="1280"
                height="960"
                loading="eager"
                className="size-full object-cover"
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
                    "relative aspect-[4/3] overflow-hidden rounded-xl border-2 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring bg-muted",
                    index === activePhoto ? "border-primary" : "border-transparent",
                  )}
                  aria-pressed={index === activePhoto}
                  aria-label={tGallery(`items.${photo.key}.alt`)}
                >
                  <SkeletonImage
                    url={photo.url}
                    usage="roomGallery"
                    thumbOnly
                    alt=""
                    width="320"
                    height="240"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className={cn(surface, "p-6 md:p-8")}>
          <p className={eyebrow}>{tRoom("roomDetails")}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl">
            {tRooms(categoryNameKey)}
          </h1>

          <div className="mt-6 flex flex-wrap gap-2">
            {size != null && (
              <Badge variant="outline" className="rounded-full">
                {tRoom("size", { size })}
              </Badge>
            )}
            {sleeps != null && (
              <Badge variant="outline" className="rounded-full">
                {tRoom("sleeps", { count: sleeps })}
              </Badge>
            )}
          </div>

          {price !== undefined && (
            <p className="mt-6 text-2xl font-bold text-primary">
              {money(price)}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                / {tRooms("rates.unit")}
              </span>
            </p>
          )}

          {features.length > 0 && specSourceRoom && (
            <>
              <h2 className="mt-8 font-display text-2xl font-semibold">{tRoom("features")}</h2>
              <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
                {features.map((feature) => (
                  <li key={feature.id} className="flex items-center gap-2">
                    <Check className="size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                    {tRoom(`items.${specSourceRoom.id}.features.${feature.id}`)}
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-6 text-sm text-muted-foreground">
            {tRooms("roomCount", { count: categoryUnits.length })}
          </p>

          <Button asChild size="lg" className="mt-5 w-full">
            <Link to="/booking" search={{ room: categoryId }}>
              {tRoom("ask")}
              <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="mt-3 w-full">
            <Link to="/rooms">{tRoom("backToRooms")}</Link>
          </Button>
        </div>
      </div>

      {/* Individual units */}
      {categoryUnits.length > 1 && (
        <section className="mt-16" aria-labelledby="units-title">
          <h2 id="units-title" className="font-display text-3xl font-semibold">
            {tRooms("unitsTitle")}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {categoryUnits.map((unit, index) => (
              <UnitCard key={unit.id} unit={unit} index={index} />
            ))}
          </div>
        </section>
      )}
    </Section>
  );
}
