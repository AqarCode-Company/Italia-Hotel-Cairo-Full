import { useCallback, useEffect, useState, type FormEvent } from "react";

import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";

import { motion } from "framer-motion";
import { toast } from "sonner";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CookingPot,
  Copy,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { DatePicker } from "@/components/ui/date-picker";

import { FormField } from "@/components/ui/form-field";

import { Input } from "@/components/ui/input";

import { ListboxSelect } from "@/components/ui/listbox-select";

import { Textarea } from "@/components/ui/textarea";

import { bookingRules } from "@/data/booking-rules";

import { hotel } from "@/data/hotel";

import { rates } from "@/data/rates";

import { publicValue } from "@/data/types";

import { getPublishedRooms } from "@/lib/published";

import { cn } from "@/lib/utils";

import { bookingUrl } from "@/lib/whatsapp";

import { useHotelSite, useSiteCopy } from "../site-context";

import { BookingConfirmation } from "../components/booking-confirmation";
import { Section, useReveal } from "../components/section";

import { SectionHeading } from "../components/section-heading";

type FieldErrors = {
  checkIn?: string | undefined;
  checkOut?: string | undefined;
  guests?: string | undefined;
};

function hotelToday(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "1970";
  return startOfDay(new Date(Number(get("year")), Number(get("month")) - 1, Number(get("day"))));
}

export function BookingSection({
  standalone = false,
  initialRoom,
}: {
  standalone?: boolean;
  initialRoom?: string;
}) {
  const { t, locale } = useSiteCopy("booking");
  const { t: tContact } = useSiteCopy("contact");
  const { t: tHotel } = useSiteCopy("hotel");
  const { t: tRoom } = useSiteCopy("room");
  const reveal = useReveal();
  const publishedRooms = getPublishedRooms();
  const [today, setToday] = useState<Date>(() => startOfDay(new Date()));
  useEffect(() => {
    setToday(hotelToday());
  }, []);
  const maxDate =
    bookingRules.maxAdvanceDays !== null ? addDays(today, bookingRules.maxAdvanceDays) : undefined;
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [roomId, setRoomId] = useState(
    publishedRooms.some((room) => room.id === initialRoom) ? (initialRoom ?? "any") : "any",
  );
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const phone = hotel.contact.landline;
  const email = publicValue(hotel.contact.email);
  const selectedRoomData = publishedRooms.find((room) => room.id === roomId);
  const maxGuestsForRoom = (id: string): number => {
    if (id === "any") return Math.max(...rates.map((r) => r.guests));
    const found = publishedRooms.find((room) => room.id === id);
    const rate = found?.ratePlanId ? rates.find((plan) => plan.id === found.ratePlanId) : undefined;
    return rate?.guests ?? (found ? publicValue(found.sleeps) : undefined) ?? 3;
  };
  const maxGuests = maxGuestsForRoom(roomId);
  const checkInDate = checkIn ? parseISO(checkIn) : undefined;
  const checkOutDate = checkOut ? parseISO(checkOut) : undefined;
  const nights =
    checkInDate && checkOutDate ? differenceInCalendarDays(checkOutDate, checkInDate) : 0;

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const minCheckIn = today;
    const minCheckOut = checkInDate ? addDays(startOfDay(checkInDate), 1) : addDays(today, 1);
    if (!checkIn) next.checkIn = t("dateRequired");
    else if (checkInDate && startOfDay(checkInDate) < minCheckIn) next.checkIn = t("checkInPast");
    else if (maxDate && checkInDate && startOfDay(checkInDate) > maxDate)
      next.checkIn = t("dateRequired");

    if (!checkOut) next.checkOut = t("dateRequired");
    else if (checkInDate && checkOutDate && startOfDay(checkOutDate) <= startOfDay(checkInDate))
      next.checkOut = t("checkOutAfter");
    else if (checkOutDate && startOfDay(checkOutDate) < minCheckOut)
      next.checkOut = t("checkOutAfter");
    else if (
      bookingRules.maxStayNights !== null &&
      checkInDate &&
      checkOutDate &&
      differenceInCalendarDays(startOfDay(checkOutDate), startOfDay(checkInDate)) >
        bookingRules.maxStayNights
    )
      next.checkOut = t("checkOutAfter");

    if (guests < 1) next.guests = t("required");
    return next;
  };

  const submitInquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!whatsapp) return;
    const room = publishedRooms.find((item) => item.id === roomId);
    const url = bookingUrl(locale, {
      checkIn,
      checkOut,
      guests,
      roomName: room ? tRoom(`items.${room.id}.name`) : undefined,
      notes,
      nights: nights > 0 ? nights : undefined,
    });
    if (!url) return;
    window.open(url, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(tHotel("address"));
      setCopied(true);
      toast.success(t("copied"));
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.section
      id="contact"
      {...reveal}
      className={cn(
        "scroll-mt-24 bg-secondary text-secondary-foreground",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 sm:px-6 md:pb-0 lg:px-0">
        <SectionHeading
          inverse
          level={standalone ? 1 : 2}
          title={tContact("title")}
          subtitle={tContact("subtitle")}
          eyebrow={tContact("eyebrow")}
          className={standalone ? "mb-8 md:mb-10" : undefined}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-5">
            <div className="rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/5 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-brand-gold">
                {t("address")}
              </p>
              <p className="mt-2 text-sm leading-7 text-secondary-foreground/85">
                {tHotel("address")}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
                  onClick={copyAddress}
                >
                  <Copy className="size-4" aria-hidden="true" />
                  {copied ? t("copied") : t("copyAddress")}
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
                >
                  <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
                    <MapPin className="size-4" aria-hidden="true" />
                    {t("openMaps")}
                  </a>
                </Button>
              </div>
            </div>
            {phone && (
              <a
                href={`tel:${phone.value}`}
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
              >
                <span>
                  <span className="block text-xs text-secondary-foreground/70">{t("callUs")}</span>
                  <span className="mt-1 block text-lg font-semibold">{phone.display}</span>
                </span>
                <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
              >
                <span>
                  <span className="block text-xs text-secondary-foreground/70">{t("emailUs")}</span>
                  <span className="mt-1 block break-all text-lg font-semibold">{email}</span>
                </span>
                <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </a>
            )}
            {publicValue(hotel.checkIn) && (
              <p className="text-sm text-secondary-foreground/80">
                <span className="font-medium text-secondary-foreground">{t("checkInTime")}:</span>{" "}
                {publicValue(hotel.checkIn)}
              </p>
            )}
            <p className="max-w-sm text-sm leading-7 text-secondary-foreground/80">
              {t("availabilityNote")}
            </p>
          </div>

          <Card className="border-border/70 bg-card text-card-foreground shadow-lift">
            <CardHeader className="px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
              <CardTitle className="font-display text-3xl">{t("title")}</CardTitle>
            </CardHeader>
            <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
              {submitted ? (
                <BookingConfirmation
                  checkIn={checkIn}
                  checkOut={checkOut}
                  guests={guests}
                  roomName={
                    selectedRoomData ? tRoom(`items.${selectedRoomData.id}.name`) : t("anyRoom")
                  }
                  onReset={() => setSubmitted(false)}
                />
              ) : (
                <form
                  className="grid gap-x-5 gap-y-5 sm:grid-cols-2"
                  onSubmit={submitInquiry}
                  noValidate
                >
                  <FormField id="check-in" label={t("checkIn")} error={errors.checkIn}>
                    <DatePicker
                      id="check-in"
                      value={checkIn}
                      onChange={(value) => {
                        setCheckIn(value);
                        if (checkOut && value && checkOut <= value) setCheckOut("");
                        setErrors((current) => ({
                          ...current,
                          checkIn: undefined,
                          checkOut: undefined,
                        }));
                      }}
                      locale={locale}
                      placeholder={t("datePlaceholder")}
                      invalid={Boolean(errors.checkIn)}
                      minDate={today}
                      maxDate={maxDate}
                      ariaDescribedBy={errors.checkIn ? "check-in-error" : undefined}
                    />
                  </FormField>
                  <FormField
                    id="check-out"
                    label={t("checkOut")}
                    error={errors.checkOut}
                    hint={
                      nights > 0
                        ? nights === 1
                          ? t("nights")
                          : t("nightsPlural", { count: nights })
                        : undefined
                    }
                  >
                    <DatePicker
                      id="check-out"
                      value={checkOut}
                      onChange={(value) => {
                        setCheckOut(value);
                        setErrors((current) => ({ ...current, checkOut: undefined }));
                      }}
                      locale={locale}
                      placeholder={t("datePlaceholder")}
                      invalid={Boolean(errors.checkOut)}
                      minDate={
                        checkInDate ? addDays(startOfDay(checkInDate), 1) : addDays(today, 1)
                      }
                      maxDate={
                        checkInDate && bookingRules.maxStayNights !== null
                          ? addDays(startOfDay(checkInDate), bookingRules.maxStayNights)
                          : maxDate
                      }
                      defaultMonth={checkInDate ?? addDays(today, 1)}
                      ariaDescribedBy={
                        errors.checkOut
                          ? "check-out-error"
                          : nights > 0
                            ? "check-out-hint"
                            : undefined
                      }
                    />
                  </FormField>
                  <FormField id="guests" label={t("guests")} error={errors.guests}>
                    <div className="flex h-11 items-center rounded-md border border-input bg-background shadow-sm">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-full rounded-none rounded-s-md"
                        aria-label={t("guestsDecrease")}
                        onClick={() => setGuests((value) => Math.max(1, value - 1))}
                        disabled={guests <= 1}
                      >
                        <Minus className="size-4" aria-hidden="true" />
                      </Button>
                      <Input
                        id="guests"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={String(guests)}
                        onChange={(event) => {
                          const digits = event.target.value.replace(/[^\d]/g, "");
                          setGuests(digits ? Math.min(maxGuests, Math.max(1, Number(digits))) : 1);
                        }}
                        aria-describedby={errors.guests ? "guests-error" : undefined}
                        className="h-full border-0 text-center shadow-none focus-visible:ring-0"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-full rounded-none rounded-e-md"
                        aria-label={t("guestsIncrease")}
                        disabled={guests >= maxGuests}
                        onClick={() => setGuests((value) => Math.min(maxGuests, value + 1))}
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </FormField>
                  <FormField id="room-type" label={t("roomType")}>
                    <ListboxSelect
                      id="room-type"
                      value={roomId}
                      onChange={(next) => {
                        setRoomId(next);
                        setGuests((value) => Math.min(value, maxGuestsForRoom(next)));
                      }}
                      ariaLabelledBy="room-type-label"
                      options={[
                        { value: "any", label: t("anyRoom") },
                        ...publishedRooms.map((room) => ({
                          value: room.id,
                          label: tRoom(`items.${room.id}.name`),
                        })),
                      ]}
                    />
                  </FormField>
                  <div className="grid gap-2 sm:col-span-2">
                    <label htmlFor="notes" className="text-sm font-medium leading-none">
                      {t("notes")}
                    </label>
                    <Textarea
                      id="notes"
                      rows={4}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="min-h-28"
                    />
                  </div>
                  {selectedRoomData && (
                    <p className="sm:col-span-2 text-xs text-muted-foreground">
                      {t("roomChoice")}: {tRoom(`items.${selectedRoomData.id}.name`)}
                    </p>
                  )}
                  <div className="sm:col-span-2">
                    {whatsapp ? (
                      <Button type="submit" size="lg" className="h-11 w-full rounded-full">
                        {t("submit")}
                        <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
                      </Button>
                    ) : (
                      <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
                        <p className="font-medium text-foreground">{t("whatsappUnavailable")}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {phone && (
                            <Button asChild variant="outline" className="rounded-full">
                              <a href={`tel:${phone.value}`}>{t("callUs")}</a>
                            </Button>
                          )}
                          {email && (
                            <Button asChild variant="outline" className="rounded-full">
                              <a href={`mailto:${email}`}>{t("emailUs")}</a>
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                    <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                      {t("availabilityNote")}
                    </p>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.section>
  );
}
