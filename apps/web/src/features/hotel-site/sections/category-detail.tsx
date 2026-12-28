import { Link } from "@tanstack/react-router";
import { Ban, CalendarDays, Clock3, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hotel } from "@/data/hotel";
import { getUnitPhotos, roomUnits, type CategoryId } from "@/data/room-categories";
import { publicValue } from "@/data/types";
import { selectedPill, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { bookingUrl } from "@/lib/whatsapp";
import { Section } from "../components/section";
import { RoomGallery } from "../components/room-gallery";
import { RoomPrice } from "../components/room-price";
import { UnitCard } from "../components/unit-card";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomFacts, type RoomFact } from "../use-room-facts";

interface Props {
  categoryId: CategoryId;
  /** The room to show; the first of its category when missing or from another one. */
  unitId?: string | undefined;
}

function FactList({ facts, className }: { facts: readonly RoomFact[]; className: string }) {
  return (
    <ul className={className}>
      {facts.map(({ id, icon: Icon, label }) => (
        <li key={id} className="flex items-center gap-3">
          <Icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

/** The page of one room, with a switch to the other rooms of its category. */
export function CategoryDetailSection({ categoryId, unitId }: Props) {
  const units = roomUnits.filter((item) => item.categoryId === categoryId);
  const unit = units.find((item) => item.id === unitId) ?? units[0];
  if (!unit) return null;
  return <RoomPage unit={unit} siblings={units} />;
}

function RoomPage({
  unit,
  siblings,
}: {
  unit: (typeof roomUnits)[number];
  siblings: typeof roomUnits;
}) {
  const { t: tRoom, locale } = useSiteCopy("room");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tRooms } = useSiteCopy("rooms");
  const { main, more } = useRoomFacts(unit);
  const { photos, borrowed } = getUnitPhotos(unit);

  const name = tRooms(`units.${unit.id}`);
  const whatsapp = bookingUrl(locale, { roomName: name });
  const checkIn = publicValue(hotel.checkIn);
  const checkOut = publicValue(hotel.checkOut);
  const stay: RoomFact[] = [
    ...(checkIn
      ? [{ id: "in", icon: Clock3, label: tRoom("stay.checkIn", { time: checkIn }) }]
      : []),
    ...(checkOut
      ? [{ id: "out", icon: Clock3, label: tRoom("stay.checkOut", { time: checkOut }) }]
      : []),
    ...(publicValue(hotel.policies.children) === "not_allowed"
      ? [{ id: "children", icon: Ban, label: tRoom("stay.children") }]
      : []),
  ];
  // Rooms of the same type first, then the others.
  const others = [
    ...siblings,
    ...roomUnits.filter((item) => item.categoryId !== unit.categoryId),
  ].filter((item) => item.id !== unit.id);

  return (
    <>
      <Section standalone>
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
            {name}
          </span>
        </nav>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
              {name}
            </h1>
            <FactList
              facts={main}
              className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground md:text-base"
            />
          </div>
          {siblings.length > 1 && (
            <nav aria-label={tRoom("chooseRoom")} className="flex flex-wrap gap-2">
              {siblings.map((item) => (
                <Button
                  key={item.id}
                  asChild
                  variant="outline"
                  className={cn(item.id === unit.id && selectedPill)}
                >
                  <Link
                    to="/rooms/$slug"
                    params={{ slug: item.categoryId }}
                    search={{ room: item.id }}
                    resetScroll={false}
                    aria-current={item.id === unit.id ? "page" : undefined}
                  >
                    {tRooms(`units.${item.id}`)}
                  </Link>
                </Button>
              ))}
            </nav>
          )}
        </div>

        <RoomGallery key={unit.id} photos={photos} />
        {borrowed && (
          <p className="mt-3 text-sm text-muted-foreground">{tRoom("photosBorrowed")}</p>
        )}

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
          <div className="grid gap-10">
            <section aria-labelledby="room-features">
              <h2 id="room-features" className="font-display text-2xl font-semibold">
                {tRoom("features")}
              </h2>
              <FactList facts={more} className="mt-5 grid gap-4 text-sm sm:grid-cols-2" />
            </section>
            <section aria-labelledby="room-stay" className="border-t border-border pt-10">
              <h2 id="room-stay" className="font-display text-2xl font-semibold">
                {tRoom("stay.title")}
              </h2>
              <FactList facts={stay} className="mt-5 grid gap-4 text-sm sm:grid-cols-2" />
              <Button asChild variant="link" className="mt-3 px-0">
                <Link to="/hotel-policies">{tRoom("stay.policies")}</Link>
              </Button>
            </section>
          </div>

          <aside
            className={cn(surface, "order-first p-6 md:p-8 lg:sticky lg:top-28 lg:order-none")}
          >
            <RoomPrice unit={unit} large />
            <Button asChild size="lg" className="mt-6 w-full">
              <Link to="/booking" search={{ room: unit.id }}>
                <CalendarDays aria-hidden="true" />
                {tRoom("ask")}
              </Link>
            </Button>
            {whatsapp && (
              <Button asChild size="lg" variant="outline" className="mt-3 w-full">
                <a href={whatsapp} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden="true" />
                  {tRoom("whatsapp")}
                </a>
              </Button>
            )}
            <p className="mt-5 text-xs leading-6 text-muted-foreground">
              {tRooms("rates.ownerNote")}
            </p>
          </aside>
        </div>
      </Section>

      <Section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
            {tRoom("otherRooms")}
          </h2>
          <Button asChild variant="outline">
            <Link to="/rooms">{tRoom("backToRooms")}</Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {others.slice(0, 3).map((item, index) => (
            <UnitCard key={item.id} unit={item} index={index} headingLevel={3} />
          ))}
        </div>
      </Section>
    </>
  );
}
