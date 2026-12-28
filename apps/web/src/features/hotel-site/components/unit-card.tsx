import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { getUnitPhotos, type RoomUnit } from "@/data/room-categories";
import { surface, surfaceHover } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomFacts } from "../use-room-facts";
import { PhotoCarousel } from "./photo-carousel";
import { RevealItem } from "./reveal";
import { RoomPrice } from "./room-price";

export interface StaySearch {
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}

/** One bookable room. The same card on the home page, the rooms page and a room's own page. */
export function UnitCard({
  unit,
  index,
  headingLevel = 2,
  stay = {},
}: {
  unit: RoomUnit;
  index: number;
  headingLevel?: 2 | 3;
  /** Dates and guests already chosen on the page, carried into the booking form. */
  stay?: StaySearch;
}) {
  const { t: tRooms } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { main, more } = useRoomFacts(unit);
  const { photos, borrowed } = getUnitPhotos(unit);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const details = {
    to: "/rooms/$slug",
    params: { slug: unit.categoryId },
    search: { room: unit.id },
  } as const;

  return (
    <RevealItem index={index} className="h-full">
      <article className={cn(surface, surfaceHover, "flex h-full flex-col overflow-hidden")}>
        <PhotoCarousel
          photos={photos}
          usage="roomCard"
          className="aspect-[4/3]"
          wrap={(photo) => (
            // The room's name below is the same link, so this one stays out of the tab order.
            <Link {...details} tabIndex={-1} className="block size-full">
              {photo}
            </Link>
          )}
        />
        <div className="flex flex-1 flex-col p-6">
          <Heading className="font-display text-2xl font-semibold">
            <Link
              {...details}
              className="rounded-md transition-colors hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              {tRooms(`units.${unit.id}`)}
            </Link>
          </Heading>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {[...main, ...more].slice(0, 4).map(({ id, icon: Icon, label }) => (
              <li key={id} className="inline-flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-brand-gold" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          {borrowed && (
            <p className="mt-3 text-xs text-muted-foreground">{tRoom("photosBorrowed")}</p>
          )}
          <div className="mt-auto pt-5">
            <div className="border-t border-border pt-5">
              <RoomPrice unit={unit} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild className="grow px-3.5">
                <Link to="/booking" search={{ ...stay, room: unit.id }}>
                  {tRoom("ask")}
                </Link>
              </Button>
              <Button asChild variant="outline" className="grow px-3.5">
                <Link {...details}>{tRoom("details")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </article>
    </RevealItem>
  );
}
