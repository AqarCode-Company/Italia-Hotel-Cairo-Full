import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { photoByKey } from "@/data/gallery";
import { rates } from "@/data/rates";
import { publicValue } from "@/data/types";
import { roomUnits, roomCategories, type CategoryId } from "@/data/room-categories";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";
import { SkeletonImage } from "../components/skeleton-image";
import { RevealItem } from "../components/reveal";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";

/**
 * The /rooms index page: one card per physical unit (5 total).
 * No filter bar — the old bed/guest filters were for the 4-room old list.
 * The price table is preserved below the cards for reference.
 */
export function AllRoomsSection() {
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tCommon } = useSiteCopy("common");
  const { money } = useRoomPrice(locale);

  return (
    <Section id="rooms" standalone>
      <SectionHeading
        level={1}
        title={tRooms("title")}
        subtitle={tRooms("subtitle")}
        eyebrow={tRooms("eyebrow")}
      />

      <p className="mb-8 text-sm text-muted-foreground">
        {tRooms("totalUnits", { count: roomUnits.length })}
      </p>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {roomUnits.map((unit, index) => {
          const category = roomCategories.find((c) => c.id === unit.categoryId);
          const photoKeys =
            unit.photoKeys && unit.photoKeys.length > 0
              ? unit.photoKeys
              : (category?.photoKeys ?? []);
          const photo = photoByKey(photoKeys[0] ?? "");
          const ratePlan = rates.find((r) => r.id === category?.ratePlanId);
          const egp = ratePlan ? publicValue(ratePlan.egp) : undefined;
          const unitName = tRooms(`units.${unit.id}` as `units.${string}`);
          const categoryName = category
            ? tRooms(`rates.${category.id}` as `rates.${CategoryId}`)
            : "";

          return (
            <RevealItem key={unit.id} index={index} className="h-full">
              <Card className="group flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                {photo && (
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <SkeletonImage
                      url={photo.url}
                      usage="roomCard"
                      alt={tGallery(`items.${photo.key}.alt`)}
                      width="960"
                      height="720"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  </div>
                )}
                <CardHeader className="gap-1 px-6 pb-2 pt-5">
                  <CardTitle className="font-display text-2xl font-semibold">
                    {unitName ?? unit.id}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{categoryName}</p>
                </CardHeader>
                <CardContent className="flex-1 px-6 pb-4">
                  {egp !== undefined && (
                    <p className="font-semibold text-primary">
                      {money(egp)}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        / {tRooms("rates.unit")}
                      </span>
                    </p>
                  )}
                </CardContent>
                <CardFooter className="grid gap-2 px-6 pb-6 sm:grid-cols-2">
                  <Button asChild variant="outline" className="rounded-full">
                    <Link to="/rooms/$slug" params={{ slug: unit.categoryId }}>
                      {tCommon("readMore")}
                    </Link>
                  </Button>
                  <Button asChild className="rounded-full">
                    <Link to="/booking" search={{ room: unit.id }}>
                      {tRoom("ask")}
                      <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </RevealItem>
          );
        })}
      </div>
    </Section>
  );
}
