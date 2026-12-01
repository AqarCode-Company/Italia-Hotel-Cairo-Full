import { useEffect, useState, type FormEvent } from "react";

import { ArrowRight, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { DatePicker } from "@/components/ui/date-picker";

import { FormField } from "@/components/ui/form-field";

import { Input } from "@/components/ui/input";

import { ListboxSelect } from "@/components/ui/listbox-select";

import { Textarea } from "@/components/ui/textarea";

import { bookingRules } from "@/data/booking-rules";

import { hotel } from "@/data/hotel";

import { publicValue } from "@/data/types";

import {
  addDaysLocal,
  hotelToday,
  maxGuestsFor,
  minCheckOut,
  nightsBetween,
  parseIsoDate,
  startOfLocalDay,
} from "@/lib/booking-dates";

import { getPublishedRooms } from "@/lib/published";

import { bookingUrl } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context-hooks";

import { BookingConfirmation } from "../components/booking-confirmation";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";
import { ContactDetails } from "./booking/contact-details";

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
  const { t: tRoom } = useSiteCopy("room");
  const publishedRooms = getPublishedRooms();
  const [today, setToday] = useState<Date>(() => hotelToday());
  useEffect(() => {
    setToday(hotelToday());
  }, []);
  const maxDate =
    bookingRules.maxAdvanceDays !== null
      ? addDaysLocal(today, bookingRules.maxAdvanceDays)
      : undefined;
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [roomId, setRoomId] = useState(
    publishedRooms.some((room) => room.id === initialRoom) ? (initialRoom ?? "any") : "any",
  );
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const selectedRoomData = publishedRooms.find((room) => room.id === roomId);
  const maxGuests = maxGuestsFor(roomId);
  const checkInDate = checkIn ? parseIsoDate(checkIn) : undefined;
  const checkOutDate = checkOut ? parseIsoDate(checkOut) : undefined;
  const nights = checkInDate && checkOutDate ? nightsBetween(checkInDate, checkOutDate) : 0;

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    const requiredCheckOut = minCheckOut(checkInDate, today);
    if (!checkIn) next.checkIn = t("dateRequired");
    else if (checkInDate && startOfLocalDay(checkInDate) < today) next.checkIn = t("checkInPast");
    else if (maxDate && checkInDate && startOfLocalDay(checkInDate) > maxDate)
      next.checkIn = t("dateRequired");

    if (!checkOut) next.checkOut = t("dateRequired");
    else if (checkOutDate && startOfLocalDay(checkOutDate) < requiredCheckOut)
      next.checkOut = t("checkOutAfter");
    else if (
      bookingRules.maxStayNights !== null &&
      checkInDate &&
      checkOutDate &&
      nightsBetween(checkInDate, checkOutDate) > bookingRules.maxStayNights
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

  return (
    <Section id="contact" tone="secondary" standalone={standalone}>
      <div>
        <SectionHeading
          inverse
          level={standalone ? 1 : 2}
          title={tContact("title")}
          subtitle={tContact("subtitle")}
          eyebrow={tContact("eyebrow")}
          className={standalone ? "mb-8 md:mb-10" : undefined}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <ContactDetails />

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
    </Section>
  );
}
