import { useState } from "react";

import { Link } from "@tanstack/react-router";

import { addDays, format, isValid, parseISO, startOfDay } from "date-fns";

import { useReducedMotion } from "framer-motion";

import { CalendarDays, MapPin, Minus, Plus, Search, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import { hotel } from "@/data/hotel";
import { rates } from "@/data/rates";
import type { PublishedRoom } from "@/data/rooms";
import { publicValue } from "@/data/types";

import { getDateLocale, getDirection, getWeekStartsOn } from "@/i18n/config";
import { getPublishedRooms } from "@/lib/published";
import { cn } from "@/lib/utils";

import { useSiteCopy } from "../site-context";

import { EditorialPhoto } from "../components/editorial-photo";
import { RevealItem } from "../components/section";

type RoomFilter = "any" | "single" | "double" | "triple";

const FIELD_CLASS =
  "flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-3 py-2.5 text-start transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function matchesFilter(room: PublishedRoom, filter: RoomFilter): boolean {
  if (filter === "any") return true;
  if (filter === "single") return room.bedTypes.includes("single");
  if (filter === "double")
    return room.bedTypes.includes("double") || room.bedTypes.includes("queen");
  return room.ratePlanId === "triple" || room.bedTypes.includes("queen");
}

function DateField({
  id,
  label,
  value,
  placeholder,
  minDate,
  onChange,
  locale,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  minDate: Date;
  onChange: (value: string) => void;
  locale: "en" | "ar";
}) {
  const [open, setOpen] = useState(false);
  const dateLocale = getDateLocale(locale);
  const parsed = value ? parseISO(value) : undefined;
  const selected = parsed && isValid(parsed) ? parsed : undefined;
  const display = selected ? format(selected, "PP", { locale: dateLocale }) : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" id={id} className={FIELD_CLASS} aria-expanded={open}>
          <CalendarDays className="size-4 shrink-0 self-start text-brand-gold" aria-hidden="true" />
          <span className="flex min-w-0 flex-col">
            <b className="truncate text-sm font-semibold leading-tight">{label}</b>
            <small className="mt-0.5 truncate text-xs text-muted-foreground">{display}</small>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={10}
        collisionPadding={12}
        className="w-auto overflow-hidden rounded-2xl border border-border bg-popover p-0 shadow-lift"
      >
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (!date) return;
            onChange(format(date, "yyyy-MM-dd"));
            setOpen(false);
          }}
          defaultMonth={selected ?? minDate}
          disabled={{ before: minDate }}
          locale={dateLocale}
          weekStartsOn={getWeekStartsOn(locale)}
          dir={getDirection(locale)}
          autoFocus
          className="bg-popover [--cell-size:2.5rem] max-[399px]:[--cell-size:2.25rem]"
        />
      </PopoverContent>
    </Popover>
  );
}

export function HomeBooking() {
  const { t } = useSiteCopy("booking");
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tHome } = useSiteCopy("home");
  const { t: tCommon } = useSiteCopy("common");
  const { t: tHotel } = useSiteCopy("hotel");
  const reduceMotion = useReducedMotion() ?? false;

  const today = startOfDay(new Date());
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("any");

  const maxGuestsForFilter = (filter: RoomFilter): number => {
    if (filter === "any") return Math.max(...rates.map((r) => r.guests));
    return rates.find((r) => r.id === filter)?.guests ?? 3;
  };
  const maxGuests = maxGuestsForFilter(roomFilter);

  const checkInDate = checkIn ? parseISO(checkIn) : undefined;
  const checkInMin =
    checkInDate && isValid(checkInDate) ? addDays(startOfDay(checkInDate), 1) : addDays(today, 1);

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

  const money = (amount: number, currency: "EGP" | "USD") =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const showRooms = () => {
    document
      .getElementById("rooms")
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <div className="relative z-30 mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 md:mt-6 lg:px-0">
        <div className="grid grid-cols-1 gap-1.5 rounded-3xl border border-border/70 bg-card/95 p-2 shadow-lift backdrop-blur-md sm:grid-cols-2 lg:flex lg:items-stretch lg:gap-1">
          <div className={cn(FIELD_CLASS, "cursor-default")}>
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

          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className={FIELD_CLASS}>
                <Users className="size-4 shrink-0 self-start text-brand-gold" aria-hidden="true" />
                <span className="flex min-w-0 flex-col">
                  <b className="truncate text-sm font-semibold leading-tight">{t("guests")}</b>
                  <small className="mt-0.5 truncate text-xs text-muted-foreground">
                    {guestLabel} · {activeRoomType}
                  </small>
                </span>
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              sideOffset={10}
              collisionPadding={12}
              className="w-72 rounded-2xl border border-border bg-popover p-4 shadow-lift"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium">{t("guests")}</span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-8 rounded-full"
                    aria-label={t("guestsDecrease")}
                    disabled={guests <= 1}
                    onClick={() => setGuests((count) => Math.max(1, count - 1))}
                  >
                    <Minus className="size-3.5" aria-hidden="true" />
                  </Button>
                  <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
                    {guests}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-8 rounded-full"
                    aria-label={t("guestsIncrease")}
                    disabled={guests >= maxGuests}
                    onClick={() => setGuests((count) => Math.min(maxGuests, count + 1))}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="mt-4 border-t border-border/70 pt-4">
                <p className="text-xs font-medium text-muted-foreground">{t("roomType")}</p>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {roomTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      aria-pressed={roomFilter === type.id}
                      onClick={() => {
                        setRoomFilter(type.id);
                        setGuests((count) => Math.min(count, maxGuestsForFilter(type.id)));
                      }}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                        roomFilter === type.id
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            size="lg"
            onClick={showRooms}
            className="mt-1 h-11 gap-2 rounded-2xl px-5 sm:col-span-2 lg:col-auto lg:ms-1 lg:mt-0 lg:size-12 lg:shrink-0 lg:self-center lg:rounded-full lg:px-0"
          >
            <Search className="size-4" aria-hidden="true" />
            <span className="lg:sr-only">{t("bar.search")}</span>
          </Button>
        </div>
      </div>

      <section
        id="rooms"
        className="relative z-20 scroll-mt-24 bg-background pb-14 pt-12 md:pb-20 md:pt-16"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold">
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
                const rate = rates.find((plan) => plan.id === room.ratePlanId);
                const egp = rate ? publicValue(rate.egp) : undefined;
                const usd = rate ? publicValue(rate.usd) : undefined;
                return (
                  <RevealItem key={room.id} index={index} className="h-full">
                    <Link
                      to="/rooms/$slug"
                      params={{ slug: room.id }}
                      className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-border/70 bg-muted shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:aspect-[3/4]"
                    >
                      <EditorialPhoto
                        imageKey={room.photoKeys[0] ?? "room-1"}
                        className="absolute inset-0"
                        imgClassName="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
                      <div className="absolute start-3 top-3 max-w-[calc(100%-1.5rem)] rounded-xl border border-border/70 bg-background/90 px-3 py-1.5 text-start text-foreground shadow-soft backdrop-blur-md">
                        {egp !== undefined && usd !== undefined ? (
                          <>
                            <p className="text-sm font-semibold leading-tight">
                              {tCommon("from")} {money(egp, "EGP")}
                            </p>
                            <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                              {money(usd, "USD")} · {tRooms("rates.unit")}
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
              const egp = publicValue(plan.egp);
              const usd = publicValue(plan.usd);
              if (egp === undefined || usd === undefined) return null;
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
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-3 text-sm">
                      <div>
                        <p className="text-[0.7rem] text-muted-foreground">{tRooms("rates.egp")}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{money(egp, "EGP")}</p>
                      </div>
                      <div>
                        <p className="text-[0.7rem] text-muted-foreground">{tRooms("rates.usd")}</p>
                        <p className="mt-0.5 font-semibold text-foreground">{money(usd, "USD")}</p>
                      </div>
                    </div>
                  </Link>
                </RevealItem>
              );
            })}
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-6 text-muted-foreground">
            {tRooms("rates.ownerNote")}
          </p>
        </div>
      </section>
    </>
  );
}
