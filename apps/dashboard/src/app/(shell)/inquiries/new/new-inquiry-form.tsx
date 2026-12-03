"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { Select } from "@/components/select";
import { DatePicker } from "@/components/date-picker";
import { cn } from "@/lib/utils";
import { createInquiryAction } from "../actions";
import type { RoomRow } from "@/lib/inquiry-types";
import type { Dict } from "@/i18n";

interface Props {
  rooms: RoomRow[];
  dict: Dict;
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="alert" className="mt-1 text-xs text-destructive">{msg}</p>;
}

const inputClass = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function NewInquiryForm({ rooms, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const getError = (key: string) => {
    const code = fieldErrors[key];
    if (!code) return undefined;
    return dict.newInquiry[code as keyof typeof dict.newInquiry] as string | undefined ?? code;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createInquiryAction(formData);
      if (res.ok && res.id) {
        toast.success(dict.newInquiry.success);
        router.push(`/inquiries/${res.id}`);
      } else if (res.fieldErrors) {
        setFieldErrors(res.fieldErrors);
      } else {
        setSubmitError(dict.newInquiry.errorSubmit);
      }
    });
  };

  const roomName = (room: RoomRow) =>
    locale === "ar" ? (room.name_ar ?? room.name_en ?? room.id) : (room.name_en ?? room.id);

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold text-foreground">{dict.newInquiry.pageTitle}</h1>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Guest name */}
        <div>
          <label htmlFor="guest_name" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldGuestName}</label>
          <input id="guest_name" name="guest_name" type="text" required autoComplete="name" className={inputClass} />
          <FieldError msg={getError("guest_name")} />
        </div>

        {/* Contact */}
        <p className="text-xs text-muted-foreground">{dict.newInquiry.fieldContactHint}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact_phone" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldPhone}</label>
            <input id="contact_phone" name="contact_phone" type="tel" dir="ltr" className={inputClass} />
            <FieldError msg={getError("contact_phone")} />
          </div>
          <div>
            <label htmlFor="contact_email" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldEmail}</label>
            <input id="contact_email" name="contact_email" type="email" dir="ltr" className={inputClass} />
            <FieldError msg={getError("contact_email")} />
          </div>
        </div>
        <FieldError msg={getError("contact")} />

        {/* Source */}
        <div>
          <label htmlFor="source" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldSource}</label>
          <Select
            id="source"
            name="source"
            defaultValue="phone"
            options={[
              { value: "phone", label: dict.source.phone },
              { value: "whatsapp", label: dict.source.whatsapp },
              { value: "walk_in", label: dict.source.walk_in },
              { value: "manual", label: dict.source.manual },
            ]}
          />
        </div>

        {/* Dates */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="check_in" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldCheckIn}</label>
            <DatePicker id="check_in" name="check_in" clearable ariaLabel={dict.newInquiry.fieldCheckIn} />
            <FieldError msg={getError("check_in")} />
          </div>
          <div>
            <label htmlFor="check_out" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldCheckOut}</label>
            <DatePicker id="check_out" name="check_out" clearable ariaLabel={dict.newInquiry.fieldCheckOut} />
            <FieldError msg={getError("check_out")} />
          </div>
        </div>

        {/* Guests */}
        <div>
          <label htmlFor="guests" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldGuests}</label>
          <input id="guests" name="guests" type="number" min="1" max="20" defaultValue="1" dir="ltr" className={cn(inputClass, "w-32")} />
          <FieldError msg={getError("guests")} />
        </div>

        {/* Room */}
        <div>
          <label htmlFor="room_id" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldRoom}</label>
          <Select
            id="room_id"
            name="room_id"
            defaultValue=""
            disabled={rooms.length === 0}
            options={[
              {
                value: "",
                label: rooms.length === 0 ? dict.newInquiry.fieldNoRoomAvailable : dict.newInquiry.fieldNoRoom,
              },
              ...rooms.map((r) => ({ value: r.id, label: roomName(r) })),
            ]}
          />
        </div>

        {/* Language */}
        <div>
          <label htmlFor="language" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldLanguage}</label>
          <Select
            id="language"
            name="language"
            defaultValue="ar"
            options={[
              { value: "ar", label: dict.inquiry.langAr },
              { value: "en", label: dict.inquiry.langEn },
            ]}
          />
        </div>

        {/* Nationality */}
        <div>
          <label htmlFor="nationality_group" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldNationality}</label>
          <Select
            id="nationality_group"
            name="nationality_group"
            defaultValue=""
            options={[
              { value: "", label: dict.newInquiry.fieldNationalityAny },
              { value: "egyptian", label: dict.inquiry.nationalityEgyptian },
              { value: "foreign", label: dict.inquiry.nationalityForeign },
            ]}
          />
        </div>

        {/* Arrival time */}
        <div>
          <label htmlFor="arrival_time" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldArrivalTime}</label>
          <input id="arrival_time" name="arrival_time" type="text" maxLength={40} className={inputClass} />
          <FieldError msg={getError("arrival_time")} />
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="notes" className="mb-1.5 block text-sm font-medium">{dict.newInquiry.fieldNotes}</label>
          <textarea id="notes" name="notes" rows={3} maxLength={1000} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <FieldError msg={getError("notes")} />
        </div>

        {submitError && <p role="alert" className="text-sm text-destructive">{submitError}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-gold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {isPending ? dict.newInquiry.submitting : dict.newInquiry.submit}
        </button>
      </form>
    </div>
  );
}
