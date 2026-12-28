import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { photoByKey } from "@/data/gallery";
import { getCategoryById, getUnitPhotoKeys, type RoomUnit } from "@/data/room-categories";
import { surface, surfaceHover } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";
import { RevealItem } from "./reveal";
import { SkeletonImage } from "./skeleton-image";

/** One bookable room. `detailsLink` is off on the category page it would link to. */
export function UnitCard({
  unit,
  index,
  detailsLink = false,
}: {
  unit: RoomUnit;
  index: number;
  detailsLink?: boolean;
}) {
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tCommon } = useSiteCopy("common");
  const { money, priceForPlan } = useRoomPrice(locale);
  const ratePlanId = getCategoryById(unit.categoryId)?.ratePlanId;
  const price = ratePlanId ? priceForPlan(ratePlanId) : undefined;
  const photo = photoByKey(getUnitPhotoKeys(unit)[0] ?? "");

  return (
    <RevealItem index={index} className="h-full">
      <article className={cn(surface, surfaceHover, "group flex h-full flex-col overflow-hidden")}>
        {photo && (
          <div className="relative aspect-[4/3] overflow-hidden bg-muted">
            <SkeletonImage
              url={photo.url}
              usage="roomCard"
              alt={tGallery(`items.${photo.key}.alt`)}
              width="960"
              height="720"
              className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-6">
          <h2 className="font-display text-2xl font-semibold">{tRooms(`units.${unit.id}`)}</h2>
          {price !== undefined && (
            <p className="mt-1 font-semibold text-primary">
              {money(price)}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                / {tRooms("rates.unit")}
              </span>
            </p>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            {detailsLink && (
              <Button asChild variant="outline" className="grow rounded-full">
                <Link to="/rooms/$slug" params={{ slug: unit.categoryId }}>
                  {tCommon("readMore")}
                </Link>
              </Button>
            )}
            <Button asChild className="grow rounded-full">
              <Link to="/booking" search={{ room: unit.id }}>
                {tRoom("ask")}
              </Link>
            </Button>
          </div>
        </div>
      </article>
    </RevealItem>
  );
}
