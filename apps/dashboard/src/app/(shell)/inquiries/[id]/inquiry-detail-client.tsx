"use client";

import { useState, useTransition, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { StatusBadge } from "@/components/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { cn } from "@/lib/utils";
import { formatDateOnly, formatTimestamp, nightsBetween } from "@/lib/dates";
import { normalizePhone, buildWhatsAppUrl } from "@/lib/phone";
import { interpolate } from "@/i18n";
import {
  updateStatusAction,
  addNoteAction,
  updateQuoteAction,
} from "../actions";
import type { InquiryRow, NoteRow, HistoryRow, InquiryStatus } from "@/lib/inquiry-types";
import { ALL_STATUSES } from "@/lib/inquiry-types";
import type { Dict } from "@/i18n";

interface Props {
  inquiry: InquiryRow;
  notes: NoteRow[];
  history: HistoryRow[];
  currentUserId: string;
  dict: Dict;
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-2 py-2 text-sm">
      <dt className="font-medium text-muted-foreground">{label}</dt>
      <dd className="text-foreground">{value ?? "—"}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      <dl className="divide-y divide-border">{children}</dl>
    </section>
  );
}

export function InquiryDetailClient({ inquiry, notes, history, currentUserId: _uid, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmTarget, setConfirmTarget] = useState<InquiryStatus | null>(null);
  const [noteBody, setNoteBody] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [quoteAmount, setQuoteAmount] = useState(
    inquiry.quoted_amount !== null ? String(inquiry.quoted_amount) : "",
  );
  const [quoteCurrency, setQuoteCurrency] = useState<"EGP" | "USD">(
    (inquiry.quoted_currency as "EGP" | "USD") ?? "EGP",
  );
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const nights =
    inquiry.check_in && inquiry.check_out
      ? nightsBetween(inquiry.check_in, inquiry.check_out)
      : null;

  /* ── WhatsApp ── */
  const phone = normalizePhone(inquiry.contact_phone);
  const inquiryLang = (inquiry.language ?? locale) as "ar" | "en";
  const waMessage =
    inquiryLang === "ar"
      ? `أهلاً، بخصوص طلبك ${inquiry.reference_code}${inquiry.check_in ? ` (${formatDateOnly(inquiry.check_in, "ar")} → ${formatDateOnly(inquiry.check_out ?? "", "ar")})` : ""}.`
      : `Hello, regarding your inquiry ${inquiry.reference_code}${inquiry.check_in ? ` (${formatDateOnly(inquiry.check_in, "en")} → ${formatDateOnly(inquiry.check_out ?? "", "en")})` : ""}.`;

  /* ── Status change ── */
  const handleStatus = (newStatus: InquiryStatus) => {
    if (newStatus === "cancelled" || newStatus === "no_show") {
      setConfirmTarget(newStatus);
      return;
    }
    doStatusChange(newStatus);
  };

  const doStatusChange = (newStatus: InquiryStatus) => {
    startTransition(async () => {
      const res = await updateStatusAction(inquiry.id, newStatus);
      if (res.ok) {
        toast.success(dict.inquiry.statusUpdated);
        router.refresh();
      } else {
        toast.error(dict.inquiry.statusError);
      }
    });
  };

  /* ── Add note ── */
  const handleNote = () => {
    const body = noteBody.trim();
    if (!body) { setNoteError(dict.inquiry.noteEmpty); return; }
    if (body.length > 2000) { setNoteError(dict.inquiry.noteTooLong); return; }
    setNoteError(null);
    startTransition(async () => {
      const res = await addNoteAction(inquiry.id, body);
      if (res.ok) {
        toast.success(dict.inquiry.noteAdded);
        setNoteBody("");
        router.refresh();
      } else {
        toast.error(dict.inquiry.noteError);
      }
    });
  };

  /* ── Quote ── */
  const handleQuote = () => {
    const amount = quoteAmount ? parseFloat(quoteAmount) : null;
    if (quoteAmount && (Number.isNaN(amount!) || amount! <= 0)) return;
    startTransition(async () => {
      const res = await updateQuoteAction(
        inquiry.id,
        amount,
        amount ? quoteCurrency : null,
      );
      if (res.ok) toast.success(dict.inquiry.quoteSaved);
      else toast.error(dict.inquiry.quoteError);
    });
  };

  const otherStatuses = ALL_STATUSES.filter((s) => s !== inquiry.status);

  return (
    <>
      <ConfirmDialog
        open={confirmTarget !== null}
        message={
          confirmTarget === "cancelled"
            ? dict.inquiry.confirmCancel
            : dict.inquiry.confirmNoShow
        }
        onConfirm={() => {
          if (confirmTarget) doStatusChange(confirmTarget);
          setConfirmTarget(null);
        }}
        onCancel={() => setConfirmTarget(null)}
      />

      <div className="space-y-4">
        {/* Back + header */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/inquiries"
            className="text-sm text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ← {dict.inquiry.backToList}
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-bold text-primary">
              {inquiry.reference_code}
            </span>
            <StatusBadge status={inquiry.status as InquiryStatus} />
          </div>

          {/* Status buttons */}
          <div className="flex flex-wrap gap-2" role="group" aria-label={dict.inquiry.changeStatus}>
            {otherStatuses.map((s) => (
              <button
                key={s}
                type="button"
                disabled={isPending}
                onClick={() => handleStatus(s as InquiryStatus)}
                className={cn(
                  "h-8 rounded-full border border-border px-3 text-xs font-medium",
                  "hover:bg-muted disabled:opacity-50",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                → {dict.status[s as InquiryStatus]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Details */}
          <Section title={dict.inquiry.sectionDetails}>
            <Field label={dict.inquiry.fieldRef} value={inquiry.reference_code} />
            <Field label={dict.inquiry.fieldStatus} value={<StatusBadge status={inquiry.status as InquiryStatus} />} />
            <Field label={dict.inquiry.fieldSource} value={dict.source[inquiry.source as keyof typeof dict.source]} />
            <Field label={dict.inquiry.fieldGuests} value={inquiry.guests} />
            <Field label={dict.inquiry.fieldRoomLabel} value={inquiry.room_label} />
            <Field
              label={dict.inquiry.fieldLanguage}
              value={inquiry.language === "ar" ? dict.inquiry.langAr : inquiry.language === "en" ? dict.inquiry.langEn : inquiry.language}
            />
            <Field
              label={dict.inquiry.fieldNationality}
              value={
                inquiry.nationality_group === "egyptian"
                  ? dict.inquiry.nationalityEgyptian
                  : inquiry.nationality_group === "foreign"
                    ? dict.inquiry.nationalityForeign
                    : null
              }
            />
            <Field label={dict.inquiry.fieldArrivalTime} value={inquiry.arrival_time} />
          </Section>

          {/* Contact */}
          <Section title={dict.inquiry.sectionContact}>
            <Field label="Phone" value={inquiry.contact_phone} />
            <Field label="Email" value={inquiry.contact_email} />
            {/* WhatsApp reply */}
            {inquiry.contact_phone && (
              <div className="py-2">
                {phone.valid ? (
                  <a
                    href={buildWhatsAppUrl(phone.digits, waMessage)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-[#25d366] px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {dict.inquiry.whatsappReply}
                  </a>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {dict.inquiry.whatsappNoPrefix}
                  </p>
                )}
              </div>
            )}
          </Section>

          {/* Dates */}
          <Section title={dict.inquiry.sectionDates}>
            <Field label={dict.inquiry.fieldCheckIn} value={formatDateOnly(inquiry.check_in, locale)} />
            <Field label={dict.inquiry.fieldCheckOut} value={formatDateOnly(inquiry.check_out, locale)} />
            {nights !== null && (
              <Field label={dict.inquiry.fieldNights} value={nights} />
            )}
            <Field label={dict.inquiry.fieldConsent} value={formatTimestamp(inquiry.consent_at, locale)} />
            <Field label={dict.inquiry.fieldConsentVersion} value={inquiry.consent_version} />
            <Field label={dict.inquiry.fieldCreated} value={formatTimestamp(inquiry.created_at, locale)} />
            <Field label={dict.inquiry.fieldUpdated} value={formatTimestamp(inquiry.updated_at, locale)} />
          </Section>

          {/* Internal / Quote */}
          <Section title={dict.inquiry.sectionInternal}>
            <div className="py-2">
              <p className="mb-2 text-xs text-muted-foreground">{dict.inquiry.quotedHint}</p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  placeholder={dict.inquiry.fieldQuotedAmount}
                  className="h-9 w-36 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <select
                  value={quoteCurrency}
                  onChange={(e) => setQuoteCurrency(e.target.value as "EGP" | "USD")}
                  className="h-9 rounded-lg border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="EGP">EGP</option>
                  <option value="USD">USD</option>
                </select>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleQuote}
                  className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dict.inquiry.quoteSave}
                </button>
              </div>
            </div>
          </Section>
        </div>

        {/* Guest notes */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {dict.inquiry.fieldNotes}
          </h2>
          <p className="py-2 text-sm leading-6 text-foreground whitespace-pre-wrap">
            {inquiry.notes ?? "—"}
          </p>
        </section>

        {/* Internal notes */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {dict.inquiry.sectionNotes}
          </h2>

          {/* Add note form */}
          <div className="mb-4">
            <textarea
              ref={noteRef}
              value={noteBody}
              onChange={(e) => { setNoteBody(e.target.value); setNoteError(null); }}
              placeholder={dict.inquiry.notePlaceholder}
              rows={3}
              maxLength={2000}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {noteError && <p className="mt-1 text-xs text-destructive">{noteError}</p>}
            <button
              type="button"
              disabled={isPending || !noteBody.trim()}
              onClick={handleNote}
              className="mt-2 h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {dict.inquiry.noteSubmit}
            </button>
          </div>

          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground">{dict.inquiry.noNotes}</p>
          ) : (
            <ul className="space-y-3">
              {notes.map((note) => (
                <li key={note.id} className="rounded-lg border border-border bg-muted/40 p-3">
                  <p className="text-sm leading-6 text-foreground whitespace-pre-wrap">{note.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatTimestamp(note.created_at, locale)}
                    {" · "}
                    {dict.inquiry.historyBy}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Status history */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {dict.inquiry.sectionHistory}
          </h2>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">{dict.inquiry.noHistory}</p>
          ) : (
            <ol className="relative border-s border-border ps-5">
              {history.map((h) => (
                <li key={h.id} className="mb-4 ms-2">
                  <span className="absolute -start-1.5 mt-1.5 size-3 rounded-full border border-border bg-background" />
                  <p className="text-sm text-foreground">
                    {h.from_status === null
                      ? interpolate(dict.inquiry.historyCreated, {
                          to: dict.status[h.to_status as InquiryStatus] ?? h.to_status,
                        })
                      : interpolate(dict.inquiry.historyChanged, {
                          from: dict.status[h.from_status as InquiryStatus] ?? h.from_status,
                          to: dict.status[h.to_status as InquiryStatus] ?? h.to_status,
                        })}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatTimestamp(h.changed_at, locale)}
                    {" · "}
                    {dict.inquiry.historyBy}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
