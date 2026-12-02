import { useState } from "react";

import { Link } from "@tanstack/react-router";

import { MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

import { rates } from "@/data/rates";
import type { PublishedRoom } from "@/data/rooms";
import { publicValue } from "@/data/types";

import { hotelToday, maxGuestsFor, minCheckOut, parseIsoDate } from "@/lib/booking-dates";
import { getPublishedRooms } from "@/lib/published";
import { cn } from "@/lib/utils";

import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";

import { Container } from "../components/container";
import { EditorialPhoto } from "../components/editorial-photo";
import { RevealItem } from "../components/reveal";
import { DateField, HOME_BOOKING_FIELD_CLASS } from "./home-booking/date-field";
import { GuestPicker, type RoomFilter } from "./home-booking/guest-picker";

function matchesFilter(room: PublishedRoom, filter: RoomFilter): boolean {
  if (filter === "any") return true;
  if (filter === "single") return room.bedTypes.includes("single");
  if (filter === "double")
    return room.bedTypes.includes("double") || room.bedTypes.includes("queen");
  return room.ratePlanId === "triple" || room.bedTypes.includes("queen");
}

export function HomeBooking() {
  const { t } = useSiteCopy("booking");
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tHome } = useSiteCopy("home");
  const { t: tCommon } = useSiteCopy("common");
  const { t: tHotel } = useSiteCopy("hotel");

  const today = hotelToday();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("any");

  const maxGuests = maxGuestsFor(roomFilter);

  const checkInDate = checkIn ? parseIsoDate(checkIn) : undefined;
  const checkInMin = minCheckOut(checkInDate, today);

  const publishedRooms = getPublishedRooms();
  const visibleRooms = publishedRooms.filter((room) => matchesFilter(room, roomFilter));

  const roomTypes: Array<{ id: RoomFilter; label: string }> = [
    { id: "any", label: t("anyRoom") },
    { id: "single", label: tRooms("rates.single") },
    { id: "double", label: tRooms("rates.double") },
    { id: "triple", label: tRooms("rates.triple") },
  ];
  const activeRoomType = roomTypes.find((type) => type.id === roomFilter)?.label ?? t("anyRoom");
  const guestLabel =
    guests === 1
      ? t("bar.guestCount", { count: guests })
      : t("bar.guestCountPlural", { count: guests });

  const { currencyKey, money, priceForRoom } = useRoomPrice(locale);

  /**
   * The bar's room filter is a category; a room id can only be preselected
   * when a published room maps to that category through its rate plan.
   */
  const roomForFilter = (filter: RoomFilter): string | undefined => {
    if (filter === "any" || filter === "double") return undefined;
    return publishedRooms.find((room) => room.ratePlanId === filter)?.id;
  };
  const preselectedRoom = roomForFilter(roomFilter);
  const contactSearch = {
    ...(checkIn ? { checkin: checkIn } : {}),
    ...(checkOut ? { checkout: checkOut } : {}),
    guests,
    ...(preselectedRoom ? { room: preselectedRoom } : {}),
  };

  return (
    <>
      <Container className="relative z-30 mt-4 md:mt-6">
        <div className="grid grid-cols-1 gap-1.5 rounded-3xl border border-border/70 bg-card/95 p-2 shadow-lift backdrop-blur-md sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-1">
          <div className={cn(HOME_BOOKING_FIELD_CLASS, "cursor-default")}>
            <MapPin className="size-4 shrink-0 self-start text-brand-gold" aria-hidden="true" />
            <span className="flex min-w-0 flex-col">
              <b className="truncate text-sm font-semibold leading-tight">{t("bar.destination")}</b>
              <small className="mt-0.5 truncate text-xs text-muted-foreground">
                {t("bar.destinationHint")}
              </small>
            </span>
          </div>

          <DateField
            id="hero-check-in"
            label={t("checkIn")}
            value={checkIn}
            placeholder={t("bar.addDate")}
            minDate={today}
            locale={locale}
            onChange={(next) => {
              setCheckIn(next);
              if (checkOut && checkOut <= next) setCheckOut("");
            }}
          />

          <DateField
            id="hero-check-out"
            label={t("checkOut")}
            value={checkOut}
            placeholder={t("bar.addDate")}
            minDate={checkInMin}
            locale={locale}
            onChange={setCheckOut}
          />

          <GuestPicker
            label={t("guests")}
            summary={`${guestLabel} · ${activeRoomType}`}
            guests={guests}
            maxGuests={maxGuests}
            decreaseLabel={t("guestsDecrease")}
            increaseLabel={t("guestsIncrease")}
            roomTypeLabel={t("roomType")}
            roomFilter={roomFilter}
            roomTypes={roomTypes}
            onGuestsChange={setGuests}
            onRoomFilterChange={(next) => {
              setRoomFilter(next);
              setGuests((count) => Math.min(count, maxGuestsFor(next)));
            }}
          />

          <Button
            asChild
            size="lg"
            className="mt-1 h-11 gap-2 rounded-2xl px-5 sm:col-span-2 lg:col-auto lg:ms-1 lg:mt-0 lg:size-12 lg:shrink-0 lg:self-center lg:rounded-full lg:px-0"
          >
            <Link to="/contact" search={contactSearch}>
              <Search className="size-4" aria-hidden="true" />
              <span className="lg:sr-only">{t("bar.search")}</span>
            </Link>
          </Button>
        </div>
      </Container>

      <section
        id="rooms"
        className="relative z-20 scroll-mt-24 bg-background py-14 md:py-20 lg:py-24"
      >
        <Container>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
                {tRooms("eyebrow")}
              </p>
              <h2 className="mt-2 font-display text-4xl font-semibold leading-tight md:text-5xl">
                {tHome("featuredRooms")}
              </h2>
            </div>
            <Button asChild variant="outline" className="shrink-0 rounded-full">
              <Link to="/rooms">{tCommon("viewAll")}</Link>
            </Button>
          </div>
          <p className="mb-6 max-w-2xl text-sm leading-7 text-muted-foreground">
            {tRooms("subtitle")}
          </p>

          {visibleRooms.length === 0 ? (
            <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center">
              <p className="text-sm text-muted-foreground">{tRooms("noResults")}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-4 rounded-full"
                onClick={() => setRoomFilter("any")}
              >
                {t("anyRoom")}
              </Button>
            </div>
          ) : (
            <div
              id="rooms-grid"
              className={cn(
                "grid gap-5",
                visibleRooms.length === 1
                  ? "mx-auto max-w-md grid-cols-1"
                  : visibleRooms.length === 2
                    ? "grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
              )}
            >
              {visibleRooms.map((room, index) => {
                const amount = priceForRoom(room);
                return (
                  <RevealItem key={room.id} index={index} className="h-full">
                    <Link
                      to="/rooms/$slug"
                      params={{ slug: room.id }}
                      className="group relative block h-72 overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-80 md:h-[22rem]"
                    >
                      <EditorialPhoto
                        imageKey={room.photoKeys[0] ?? "room-1"}
                        usage="roomCard"
                        className="absolute inset-0 size-full"
                        imgClassName="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute start-3 top-3 max-w-[calc(100%-1.5rem)] rounded-xl border border-border/70 bg-background/90 px-3 py-1.5 text-start text-foreground shadow-soft backdrop-blur-md">
                        {amount !== undefined ? (
                          <>
                            <p className="text-sm font-semibold leading-tight">
                              {tCommon("from")} {money(amount)}
                            </p>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {tRooms("rates.unit")}
                            </p>
                          </>
                        ) : (
                          <p className="text-sm font-semibold">{tRoom("priceOnRequest")}</p>
                        )}
                      </div>
                      <div className="absolute inset-x-4 bottom-4 text-start text-white">
                        <h3 className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
                          {tRoom(`items.${room.id}.name`)}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/85">
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {tHotel("locationLabel")}
                        </p>
                      </div>
                    </Link>
                  </RevealItem>
                );
              })}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {rates.map((plan, index) => {
              const amount = publicValue(plan[currencyKey]);
              if (amount === undefined) return null;
              return (
                <RevealItem key={plan.id} index={index}>
                  <Link
                    to="/contact"
                    className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-foreground">
                        {tRooms(`rates.${plan.id}`)}
                      </h3>
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {tRooms("rates.unit")}
                      </span>
                    </div>
                    <div className="mt-4 border-t border-border/70 pt-3 text-sm">
                      <p className="text-xs text-muted-foreground">
                        {tRooms(`rates.${currencyKey}`)}
                      </p>
                      <p className="mt-0.5 text-base font-semibold text-foreground">
                        {money(amount)}
                      </p>
                    </div>
                  </Link>
                </RevealItem>
              );
            })}
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-6 text-muted-foreground">
            {tRooms("rates.ownerNote")}
          </p>
        </Container>
      </section>
    </>
  );
}
