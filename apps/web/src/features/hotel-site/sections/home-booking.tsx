import { useState } from "react";

import { Link } from "@tanstack/react-router";

import { MapPin, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

import { hotelToday, maxGuestsFor, minCheckOut, parseIsoDate } from "@/lib/booking-dates";
import { cn } from "@/lib/utils";

import { roomCategories, roomUnits, type RoomUnit } from "@/data/room-categories";

import { useSiteCopy } from "../site-context-hooks";

import { Container } from "../components/container";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";
import { RoomTypeCard } from "../components/room-type-card";
import { DateField, HOME_BOOKING_FIELD_CLASS } from "./home-booking/date-field";
import { GuestPicker, type RoomFilter } from "./home-booking/guest-picker";

interface RoomCard {
  unit: RoomUnit;
  /** Set when the card stands for a whole type instead of one room. */
  roomCount?: number;
}

/** One card per room type, or every room of the chosen type. */
function cardsFor(filter: RoomFilter): RoomCard[] {
  if (filter !== "any") {
    return roomUnits.filter((unit) => unit.categoryId === filter).map((unit) => ({ unit }));
  }
  return roomCategories.flatMap(({ id }) => {
    const units = roomUnits.filter((unit) => unit.categoryId === id);
    return units[0] ? [{ unit: units[0], roomCount: units.length }] : [];
  });
}

export function HomeBooking() {
  const { t } = useSiteCopy("booking");
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tHome } = useSiteCopy("home");
  const { t: tCommon } = useSiteCopy("common");

  const today = hotelToday();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("any");

  const maxGuests = maxGuestsFor(roomFilter);

  const checkInDate = checkIn ? parseIsoDate(checkIn) : undefined;
  const checkInMin = minCheckOut(checkInDate, today);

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

  const bookingSearch = {
    ...(checkIn ? { checkIn } : {}),
    ...(checkOut ? { checkOut } : {}),
    guests,
  };

  return (
    <>
      <Container className="relative z-30 mt-4 md:mt-6">
        <div className="grid grid-cols-1 gap-1.5 rounded-2xl border border-border/70 bg-card/95 p-2 shadow-lift backdrop-blur-md sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-1">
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
            className="mt-1 sm:col-span-2 lg:col-auto lg:ms-1 lg:mt-0 lg:size-12 lg:shrink-0 lg:self-center lg:px-0"
          >
            <Link to="/booking" search={bookingSearch}>
              <Search className="size-4" aria-hidden="true" />
              <span className="lg:sr-only">{t("bar.search")}</span>
            </Link>
          </Button>
        </div>
      </Container>

      <Section id="rooms" reveal={false} className="pt-16 md:pt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <SectionHeading
            align="start"
            eyebrow={tRooms("eyebrow")}
            title={tHome("featuredRooms")}
            subtitle={tRooms("subtitle")}
            className="mb-0 md:mb-0"
          />
          <Button asChild variant="outline">
            <Link to="/rooms">{tCommon("viewAll")}</Link>
          </Button>
        </div>

        <div id="rooms-grid" className="flex flex-col gap-4 sm:h-96 sm:flex-row md:h-[28rem]">
          {cardsFor(roomFilter).map(({ unit, roomCount }, index) => (
            <RoomTypeCard
              key={unit.id}
              unit={unit}
              index={index}
              title={
                roomCount === undefined
                  ? tRooms(`units.${unit.id}`)
                  : tRooms(`rates.${unit.categoryId}`)
              }
              roomCount={roomCount}
            />
          ))}
        </div>

        <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-6 text-muted-foreground">
          {tRooms("rates.ownerNote")}
        </p>
      </Section>
    </>
  );
}
