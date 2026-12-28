import { useEffect, useState, type FormEvent } from "react";

import { Link } from "@tanstack/react-router";

import { ArrowRight, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { DatePicker } from "@/components/ui/date-picker";

import { FormField } from "@/components/ui/form-field";

import { Input } from "@/components/ui/input";

import { ListboxSelect } from "@/components/ui/listbox-select";

import { Textarea } from "@/components/ui/textarea";

import { bookingRules } from "@/data/booking-rules";

import { hotel } from "@/data/hotel";

import { publicFact, publicValue } from "@/data/types";

import {
  addDaysLocal,
  hotelToday,
  maxGuestsFor,
  minCheckOut,
  nightsBetween,
  parseIsoDate,
  startOfLocalDay,
} from "@/lib/booking-dates";

import { focusFirstInvalid, toLatinDigits } from "@/lib/forms";

import { loadGuestContact } from "@/lib/account-data";

import { useAuthSession } from "@/features/auth/session-hooks";

import { runBookingFlow, type BookingFlowResult } from "@/lib/booking-flow";

import type { InquiryField, InquiryIssue, NationalityGroup } from "@/lib/inquiry";

import { roomUnits, roomCategories, type CategoryId } from "@/data/room-categories";

import { fieldControl } from "@/lib/surfaces";

import { cn } from "@/lib/utils";

import { useSiteCopy } from "../site-context-hooks";

import { BookingConfirmation } from "../components/booking-confirmation";
import { FormPage } from "../components/form-page";

type FieldErrors = Partial<Record<InquiryField, string>>;

export function BookingSection({
  initialRoom,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
}: {
  initialRoom?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
}) {
  const { t, locale } = useSiteCopy("booking");
  const { t: tRooms } = useSiteCopy("rooms");
  const [today, setToday] = useState<Date>(() => hotelToday());
  useEffect(() => {
    setToday(hotelToday());
  }, []);
  const maxDate =
    bookingRules.maxAdvanceDays !== null
      ? addDaysLocal(today, bookingRules.maxAdvanceDays)
      : undefined;
  const [checkIn, setCheckIn] = useState(initialCheckIn ?? "");
  const [checkOut, setCheckOut] = useState(initialCheckOut ?? "");
  const [roomId, setRoomId] = useState(
    (roomUnits as readonly { id: string }[]).some((u) => u.id === initialRoom) ||
      (roomCategories as readonly { id: string }[]).some((c) => c.id === initialRoom)
      ? (initialRoom ?? "any")
      : "any",
  );
  const [guests, setGuests] = useState(() =>
    Math.max(1, Math.min(initialGuests ?? 1, maxGuestsFor(roomId))),
  );
  const [guestName, setGuestName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [nationalityGroup, setNationalityGroup] = useState<NationalityGroup | "any">("any");
  const [arrivalTime, setArrivalTime] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState<BookingFlowResult | null>(null);
  const { user } = useAuthSession();
  const userId = user?.id;
  const userEmail = user?.email;
  // Signed-in guests do not retype what their account holds. Anything already typed stays.
  useEffect(() => {
    if (!userId) return;
    let current = true;
    setContactEmail((value) => value || (userEmail ?? ""));
    loadGuestContact()
      .then((contact) => {
        if (!current || !contact) return;
        setGuestName((value) => value || contact.name);
        setContactPhone((value) => value || contact.phone);
      })
      .catch(() => {
        // The form works without it.
      });
    return () => {
      current = false;
    };
  }, [userId, userEmail]);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const phone = publicFact(hotel.contact.landline);
  const email = publicValue(hotel.contact.email);
  const selectedUnit = roomUnits.find((u) => u.id === roomId);
  const selectedCategory = roomCategories.find((c) => c.id === roomId);
  const maxGuests = maxGuestsFor(roomId);
  const checkInDate = checkIn ? parseIsoDate(checkIn) : undefined;
  const checkOutDate = checkOut ? parseIsoDate(checkOut) : undefined;
  const nights = checkInDate && checkOutDate ? nightsBetween(checkInDate, checkOutDate) : 0;
  const requiredCheckOut = minCheckOut(checkInDate, today);

  const selectedRoomName = selectedUnit
    ? tRooms(`units.${selectedUnit.id}` as `units.${string}`)
    : selectedCategory
      ? tRooms(`rates.${selectedCategory.id}` as `rates.${CategoryId}`)
      : undefined;

  const clearErrors = (...fields: InquiryField[]) =>
    setErrors((current) => {
      if (!fields.some((field) => current[field])) return current;
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });

  /** Maps an issue code from lib/inquiry to the translated error message. */
  const translateIssue = (issue: InquiryIssue): string => {
    switch (issue) {
      case "nameShort":
        return t("errors.nameShort");
      case "nameLong":
        return t("errors.nameLong");
      case "missingPhone":
        return t("errors.missingPhone");
      case "missingEmail":
        return t("errors.missingEmail");
      case "phoneInvalid":
        return t("errors.phoneInvalid");
      case "emailInvalid":
        return t("errors.emailInvalid");
      case "dateRequired":
        return t("dateRequired");
      case "datePast":
        return t("checkInPast");
      case "dateOrder":
        return t("checkOutAfter");
      case "stayTooLong":
        return t("errors.stayTooLong");
      case "guestsRange":
        return t("errors.guestsRange");
      case "nationalityInvalid":
        return t("errors.nationalityInvalid");
      case "arrivalTooLong":
        return t("errors.arrivalTooLong");
      case "notesTooLong":
        return t("errors.notesTooLong");
      case "consentRequired":
        return t("errors.consentRequired");
    }
  };

  const submitInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!whatsapp || pending) return;
    const form = event.currentTarget;
    setPending(true);
    const result = await runBookingFlow(
      locale,
      {
        guestName,
        contactPhone,
        contactEmail,
        checkIn,
        checkOut,
        guests,
        language: locale,
        // The database accepts exact rooms only, so a room type goes in the label.
        roomId: selectedUnit?.id ?? null,
        roomLabel: selectedCategory ? selectedRoomName : undefined,
        nationalityGroup: nationalityGroup === "any" ? null : nationalityGroup,
        arrivalTime,
        notes,
        consent,
        roomName: selectedRoomName,
        nights: nights > 0 ? nights : undefined,
      },
      honeypot,
    );
    setPending(false);
    if (Object.keys(result.issues).length > 0) {
      const nextErrors: FieldErrors = {};
      for (const field of Object.keys(result.issues) as InquiryField[]) {
        const issue = result.issues[field];
        if (issue) nextErrors[field] = translateIssue(issue);
      }
      setErrors(nextErrors);
      setConfirm(null);
      focusFirstInvalid(form);
      return;
    }
    setErrors({});
    setConfirm(result);
    // The awaited call may break the user-gesture chain on iOS Safari, so the
    // confirmation card always carries an explicit "Open WhatsApp" button.
    if (result.whatsappUrl) {
      window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <FormPage
      title={t("title")}
      subtitle={t("subtitle")}
      eyebrow={t("eyebrow")}
      formTitle={t("formTitle")}
    >
      {confirm ? (
        <BookingConfirmation
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          locale={locale}
          roomName={selectedRoomName ?? t("anyRoom")}
          referenceCode={confirm.referenceCode}
          whatsappUrl={confirm.whatsappUrl}
          rateLimited={confirm.rateLimited}
          contactEmail={contactEmail.trim()}
          onReset={() => {
            setConfirm(null);
            setConsent(false);
          }}
        />
      ) : (
        <form
          className="relative grid gap-x-5 gap-y-5 sm:grid-cols-2"
          onSubmit={submitInquiry}
          noValidate
        >
          <FormField id="guest-name" label={t("form.name")} error={errors.guestName}>
            <Input
              id="guest-name"
              value={guestName}
              autoComplete="name"
              placeholder={t("form.namePlaceholder")}
              onChange={(event) => {
                setGuestName(event.target.value);
                clearErrors("guestName");
              }}
              aria-invalid={Boolean(errors.guestName)}
              aria-describedby={errors.guestName ? "guest-name-error" : undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="nationality-group" label={t("form.nationality")} note={t("form.optional")}>
            <ListboxSelect
              id="nationality-group"
              value={nationalityGroup}
              onChange={(next) => setNationalityGroup(next as NationalityGroup | "any")}
              ariaLabelledBy="nationality-group-label"
              options={[
                { value: "any", label: t("form.nationalityAny") },
                { value: "egyptian", label: t("form.nationalityEgyptian") },
                { value: "foreign", label: t("form.nationalityForeign") },
              ]}
            />
          </FormField>
          <FormField
            id="contact-phone"
            label={t("form.phone")}
            error={errors.contactPhone}
            hint={t("form.contactBoth")}
          >
            <Input
              id="contact-phone"
              type="tel"
              value={contactPhone}
              autoComplete="tel"
              placeholder={t("form.phonePlaceholder")}
              onChange={(event) => {
                setContactPhone(event.target.value);
                clearErrors("contactPhone");
              }}
              aria-invalid={Boolean(errors.contactPhone)}
              aria-describedby={errors.contactPhone ? "contact-phone-error" : "contact-phone-hint"}
              aria-required="true"
            />
          </FormField>
          <FormField id="contact-email" label={t("form.email")} error={errors.contactEmail}>
            <Input
              id="contact-email"
              type="email"
              value={contactEmail}
              autoComplete="email"
              placeholder={t("form.emailPlaceholder")}
              onChange={(event) => {
                setContactEmail(event.target.value);
                clearErrors("contactEmail");
              }}
              aria-invalid={Boolean(errors.contactEmail)}
              aria-describedby={errors.contactEmail ? "contact-email-error" : undefined}
              aria-required="true"
            />
          </FormField>
          <FormField id="check-in" label={t("checkIn")} error={errors.checkIn}>
            <DatePicker
              id="check-in"
              value={checkIn}
              onChange={(value) => {
                setCheckIn(value);
                if (checkOut && value && checkOut <= value) setCheckOut("");
                clearErrors("checkIn", "checkOut");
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
            hint={nights > 0 ? t("nights", { count: nights }) : undefined}
          >
            <DatePicker
              id="check-out"
              value={checkOut}
              onChange={(value) => {
                setCheckOut(value);
                clearErrors("checkOut");
              }}
              locale={locale}
              placeholder={t("datePlaceholder")}
              invalid={Boolean(errors.checkOut)}
              minDate={requiredCheckOut}
              maxDate={
                checkInDate && bookingRules.maxStayNights !== null
                  ? addDaysLocal(startOfLocalDay(checkInDate), bookingRules.maxStayNights)
                  : maxDate
              }
              defaultMonth={checkInDate ?? addDaysLocal(today, 1)}
              ariaDescribedBy={
                errors.checkOut ? "check-out-error" : nights > 0 ? "check-out-hint" : undefined
              }
            />
          </FormField>
          <FormField
            id="guests"
            label={t("guests")}
            error={errors.guests}
            hint={t("guestsMax", { count: maxGuests })}
          >
            <div
              className={cn(
                fieldControl,
                "flex h-11 items-center overflow-hidden focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
              )}
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-full w-11 shrink-0 rounded-none"
                aria-label={t("guestsDecrease")}
                onClick={() => setGuests((value) => Math.max(1, value - 1))}
                disabled={guests <= 1}
              >
                <Minus className="size-4" aria-hidden="true" />
              </Button>
              <Input
                id="guests"
                inputMode="numeric"
                autoComplete="off"
                onFocus={(event) => event.target.select()}
                value={String(guests)}
                onChange={(event) => {
                  const digits = toLatinDigits(event.target.value).replace(/\D/g, "");
                  setGuests(digits ? Math.min(maxGuests, Math.max(1, Number(digits))) : 1);
                }}
                aria-describedby={errors.guests ? "guests-error" : "guests-hint"}
                className="h-full rounded-none border-0 bg-transparent text-center shadow-none focus-visible:ring-0"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-full w-11 shrink-0 rounded-none"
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
                setGuests((value) => Math.min(value, maxGuestsFor(next)));
              }}
              ariaLabelledBy="room-type-label"
              options={[
                { value: "any", label: t("anyRoom") },
                ...(selectedCategory && selectedRoomName
                  ? [{ value: selectedCategory.id, label: selectedRoomName }]
                  : []),
                ...roomCategories.flatMap((cat) => [
                  ...roomUnits
                    .filter((u) => u.categoryId === cat.id)
                    .map((u) => ({
                      value: u.id,
                      label: tRooms(`units.${u.id}` as `units.${string}`) ?? u.id,
                    })),
                ]),
              ]}
            />
          </FormField>
          <FormField
            id="arrival-time"
            label={t("form.arrival")}
            note={t("form.optional")}
            error={errors.arrivalTime}
            className="sm:col-span-2"
          >
            <Input
              id="arrival-time"
              value={arrivalTime}
              placeholder={t("form.arrivalPlaceholder")}
              onChange={(event) => {
                setArrivalTime(event.target.value);
                clearErrors("arrivalTime");
              }}
              aria-invalid={Boolean(errors.arrivalTime)}
              aria-describedby={errors.arrivalTime ? "arrival-time-error" : undefined}
            />
          </FormField>
          <FormField
            id="notes"
            label={t("notes")}
            note={t("form.optional")}
            error={errors.notes}
            className="sm:col-span-2"
          >
            <Textarea
              id="notes"
              rows={4}
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                clearErrors("notes");
              }}
              aria-invalid={Boolean(errors.notes)}
              aria-describedby={errors.notes ? "notes-error" : undefined}
            />
          </FormField>
          <div className="sm:col-span-2">
            <label
              htmlFor="consent"
              className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-foreground"
            >
              <input
                id="consent"
                type="checkbox"
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked);
                  clearErrors("consent");
                }}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? "consent-error" : undefined}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span>
                {t("form.consent")}{" "}
                <Link
                  to="/privacy"
                  className="font-medium underline underline-offset-4 hover:text-primary"
                >
                  {t("form.privacyLink")}
                </Link>
              </span>
            </label>
            {errors.consent ? (
              <p id="consent-error" role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.consent}
              </p>
            ) : null}
          </div>
          {/* Honeypot: invisible to humans and screen readers; only bots fill it. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -start-[9999px] top-auto h-px w-px overflow-hidden"
          >
            <label htmlFor="website">{t("form.honeypotLabel")}</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            {whatsapp ? (
              <Button type="submit" size="lg" disabled={pending} className="w-full">
                {pending ? t("form.sending") : t("submit")}
                {!pending && <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />}
              </Button>
            ) : (
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm">
                <p className="font-medium text-foreground">{t("whatsappUnavailable")}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {phone && (
                    <Button asChild variant="outline">
                      <a href={`tel:${phone.value}`}>{t("callUs")}</a>
                    </Button>
                  )}
                  {email && (
                    <Button asChild variant="outline">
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
    </FormPage>
  );
}
