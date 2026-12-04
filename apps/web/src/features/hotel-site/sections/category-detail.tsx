import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { m } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { photoByKey, type GalleryImage } from "@/data/gallery";
import { rooms } from "@/data/rooms";
import { rates } from "@/data/rates";
import { publicValue } from "@/data/types";
import { getCategoryById, roomUnits, type CategoryId } from "@/data/room-categories";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";
import { useReveal } from "../components/use-reveal";
import { SkeletonImage } from "../components/skeleton-image";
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
  const { money } = useRoomPrice(locale);
  const reveal = useReveal();
  const [activePhoto, setActivePhoto] = useState(0);

  const category = getCategoryById(categoryId);
  if (!category) return null;

  const ratePlan = rates.find((r) => r.id === category.ratePlanId);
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

  const egp = ratePlan ? publicValue(ratePlan.egp) : undefined;
  const categoryNameKey = `rates.${categoryId}` as `rates.${CategoryId}`;

  return (
    <m.article {...reveal} className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0">
        {/* Breadcrumb */}
        <nav
          aria-label={tA11y("mainNavigation")}
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="inline-flex min-h-6 items-center hover:text-primary">
            {tNav("home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/rooms" className="inline-flex min-h-6 items-center hover:text-primary">
            {tNav("rooms")}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{tRooms(categoryNameKey)}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Photo gallery */}
          <div>
            {mainPhoto && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-soft">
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
                      "relative aspect-[4/3] overflow-hidden rounded-lg border-2 bg-muted",
                      index === activePhoto ? "border-primary" : "border-transparent",
                    )}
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
          <div className="h-fit rounded-2xl border border-border bg-card p-7 shadow-lift md:p-9">
            <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
              {tRoom("roomDetails")}
            </p>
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

            {egp !== undefined && (
              <p className="mt-6 text-2xl font-bold text-primary">
                {money(egp)}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / {tRooms("rates.unit")}
                </span>
              </p>
            )}

            {features.length > 0 && specSourceRoom && (
              <>
                <h2 className="mt-8 text-sm font-semibold">{tRoom("features")}</h2>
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

            <Button asChild size="lg" className="mt-5 w-full rounded-full shadow-gold">
              <Link to="/booking" search={{ room: categoryId }}>
                {tRoom("ask")}
                <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="ghost" className="mt-3 w-full rounded-full">
              <Link to="/rooms">{tRoom("backToRooms")}</Link>
            </Button>
          </div>
        </div>

        {/* Individual units */}
        {categoryUnits.length > 0 && (
          <section className="mt-16" aria-labelledby="units-title">
            <h2 id="units-title" className="font-display text-3xl font-semibold">
              {tRooms("unitsTitle")}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {categoryUnits.map((unit) => {
                const unitName = tRooms(`units.${unit.id}` as `units.${string}`);
                const unitPhotoKeys =
                  unit.photoKeys && unit.photoKeys.length > 0 ? unit.photoKeys : category.photoKeys;
                const unitPhoto = photoByKey(unitPhotoKeys[0] ?? "");
                return (
                  <Card key={unit.id} className="overflow-hidden shadow-soft">
                    {unitPhoto && (
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                        <SkeletonImage
                          url={unitPhoto.url}
                          usage="roomCard"
                          alt={tGallery(`items.${unitPhoto.key}.alt`)}
                          width="960"
                          height="720"
                          className="size-full object-cover"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="font-display text-xl font-semibold">
                        {unitName ?? unit.id}
                      </CardTitle>
                    </CardHeader>
                    <CardFooter>
                      <Button asChild className="w-full rounded-full">
                        <Link to="/booking" search={{ room: unit.id }}>
                          {tRoom("ask")}
                          <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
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
    </m.article>
  );
}
