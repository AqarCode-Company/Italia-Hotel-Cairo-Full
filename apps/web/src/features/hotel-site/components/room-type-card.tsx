import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getCategoryById, getUnitPhotos, type RoomUnit } from "@/data/room-categories";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomFacts } from "../use-room-facts";
import { useRoomPrice } from "../use-room-price";
import { RevealItem } from "./reveal";
import { SkeletonImage } from "./skeleton-image";

/**
 * The home page's tall photo card. In a row of them, the one pointed at or
 * focused widens and shows what the room offers. Touch screens have no hover,
 * so there the details always show.
 */
export function RoomTypeCard({
  unit,
  index,
  title,
  roomCount,
}: {
  unit: RoomUnit;
  index: number;
  title: string;
  /** How many rooms the card stands for, when it stands for a type. */
  roomCount?: number | undefined;
}) {
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tCommon } = useSiteCopy("common");
  const { money, priceForPlan } = useRoomPrice(locale);
  const { main, more } = useRoomFacts(unit);
  const price = priceForPlan(getCategoryById(unit.categoryId)?.ratePlanId);
  const photo = getUnitPhotos(unit).photos[0];

  return (
    <RevealItem
      index={index}
      className="min-w-0 basis-0 transition-[flex-grow] duration-700 ease-out sm:grow sm:hover:grow-[1.8] sm:has-focus-visible:grow-[1.8] motion-reduce:transition-none"
    >
      <Link
        to="/rooms/$slug"
        params={{ slug: unit.categoryId }}
        search={{ room: unit.id }}
        className="group relative block h-96 overflow-hidden rounded-2xl bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:h-full lg:rounded-4xl"
      >
        {photo && (
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none">
            <SkeletonImage
              url={photo.url}
              usage="editorial"
              alt=""
              width="1280"
              height="960"
              className="size-full object-cover"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-transparent" />
        <div className="absolute start-4 top-4 max-w-[calc(100%-2rem)] rounded-xl border border-border/70 bg-background/90 px-3 py-1.5 text-start text-foreground shadow-soft backdrop-blur-md">
          {price === undefined ? (
            <p className="text-sm font-semibold">{tRoom("priceOnRequest")}</p>
          ) : (
            <>
              <p className="text-sm font-semibold leading-tight">
                {tCommon("from")} {money(price)}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{tRooms("rates.unit")}</p>
            </>
          )}
        </div>
        <div className="absolute inset-x-4 bottom-4 text-start text-white lg:inset-x-6 lg:bottom-6">
          <h3 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">{title}</h3>
          {roomCount !== undefined && (
            <p className="mt-1.5 text-xs text-white/85">
              {tRooms("roomCount", { count: roomCount })}
            </p>
          )}
          <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-hover:delay-150 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
            <div className="overflow-hidden">
              <ul className="flex flex-wrap gap-x-4 gap-y-2 pt-3 text-sm text-white/90">
                {[...main, ...more].slice(0, 5).map(({ id, icon: Icon, label }) => (
                  <li key={id} className="inline-flex items-center gap-2 whitespace-nowrap">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
                {tRoom("details")}
                <ArrowRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </p>
            </div>
          </div>
        </div>
      </Link>
    </RevealItem>
  );
}
