import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import {
  validateContact,
  submitContactMessage,
  contactWhatsAppUrl,
  type ContactFormValues,
  type ContactField,
  type ContactIssue,
} from "@/lib/contact-flow";
import { useSiteCopy } from "../site-context-hooks";
import { FormPage } from "../components/form-page";
import { focusFirstInvalid } from "@/lib/forms";

type FieldErrors = Partial<Record<ContactField, string>>;

export function ContactPageSection() {
  const { t, locale } = useSiteCopy("contact");
  const whatsapp = publicValue(hotel.contact.whatsapp);

  const [guestName, setGuestName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | undefined>();
  const [rateLimited, setRateLimited] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const clearErrors = (...fields: ContactField[]) =>
    setErrors((current) => {
      if (!fields.some((field) => current[field])) return current;
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });

  const translateIssue = (issue: ContactIssue): string => {
    const map: Record<ContactIssue, string> = {
      nameShort: t("errors.nameShort"),
      nameLong: t("errors.nameLong"),
      contactRequired: t("errors.contactRequired"),
      phoneInvalid: t("errors.phoneInvalid"),
      emailInvalid: t("errors.emailInvalid"),
      messageRequired: t("errors.messageRequired"),
      messageTooLong: t("errors.messageTooLong"),
      consentRequired: t("errors.consentRequired"),
    };
    return map[issue] ?? issue;
  };

  const openWhatsApp = () => {
    const url = contactWhatsAppUrl(locale, guestName, referenceCode);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setPending(true);
    const values: ContactFormValues = {
      guestName,
      contactPhone,
      contactEmail,
      message,
      language: locale,
      consent,
    };
    const issues = validateContact(values);
    if (Object.keys(issues).length > 0) {
      const nextErrors: FieldErrors = {};
      for (const field of Object.keys(issues) as ContactField[]) {
        const issue = issues[field];
        if (issue) nextErrors[field] = translateIssue(issue);
      }
      setErrors(nextErrors);
      setPending(false);
      focusFirstInvalid(form);
      return;
    }
    setErrors({});
    const result = await submitContactMessage(values, honeypot);
    setPending(false);
    if (result.ok) {
      setReferenceCode(result.referenceCode);
      setSubmitted(true);
    } else if (result.reason === "rate_limited") {
      setRateLimited(true);
      setSubmitted(true);
    } else if (result.reason === "unavailable") {
      // Supabase not configured — open WhatsApp directly
      setSubmitted(true);
    } else {
      setErrors({ guestName: t("errors.submitFailed") });
    }
  };

  const reset = () => {
    setSubmitted(false);
    setReferenceCode(undefined);
    setRateLimited(false);
    setConsent(false);
    setMessage("");
  };

  return (
    <FormPage
      title={t("title")}
      subtitle={t("subtitle")}
      eyebrow={t("eyebrow")}
      formTitle={t("formTitle")}
    >
      {submitted ? (
        <div className="space-y-4">
          {referenceCode && (
            <p className="text-sm text-muted-foreground">
              {t("successRef")}:{" "}
              <span className="font-mono font-semibold text-foreground">{referenceCode}</span>
            </p>
          )}
          <p className="text-sm leading-6 text-muted-foreground">
            {rateLimited ? t("rateLimited") : t("successBody")}
          </p>
          {whatsapp && (
            <Button type="button" size="lg" className="w-full rounded-full" onClick={openWhatsApp}>
              {t("whatsappAlso")}
              <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
            </Button>
          )}
          <Button type="button" variant="ghost" className="w-full rounded-full" onClick={reset}>
            {t("reset")}
          </Button>
        </div>
      ) : (
        <form className="relative grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit} noValidate>
          <FormField
            id="c-guest-name"
            label={t("form.name")}
            error={errors.guestName}
            className="sm:col-span-2"
          >
            <Input
              id="c-guest-name"
              value={guestName}
              autoComplete="name"
              placeholder={t("form.namePlaceholder")}
              onChange={(e) => {
                setGuestName(e.target.value);
                clearErrors("guestName");
              }}
              aria-invalid={Boolean(errors.guestName)}
              aria-describedby={errors.guestName ? "c-guest-name-error" : undefined}
            />
          </FormField>
          <FormField
            id="c-phone"
            label={t("form.phone")}
            error={errors.contactPhone}
            hint={errors.contact ? undefined : t("form.contactEither")}
          >
            <Input
              id="c-phone"
              type="tel"
              value={contactPhone}
              autoComplete="tel"
              placeholder={t("form.phonePlaceholder")}
              onChange={(e) => {
                setContactPhone(e.target.value);
                clearErrors("contactPhone", "contact");
              }}
              aria-invalid={Boolean(errors.contactPhone || errors.contact)}
              aria-describedby={
                errors.contactPhone
                  ? "c-phone-error"
                  : errors.contact
                    ? "c-contact-error"
                    : "c-phone-hint"
              }
            />
          </FormField>
          <FormField id="c-email" label={t("form.email")} error={errors.contactEmail}>
            <Input
              id="c-email"
              type="email"
              value={contactEmail}
              autoComplete="email"
              placeholder={t("form.emailPlaceholder")}
              onChange={(e) => {
                setContactEmail(e.target.value);
                clearErrors("contactEmail", "contact");
              }}
              aria-invalid={Boolean(errors.contactEmail)}
              aria-describedby={errors.contactEmail ? "c-email-error" : undefined}
            />
          </FormField>
          {errors.contact && (
            <p id="c-contact-error" role="alert" className="text-sm text-destructive sm:col-span-2">
              {errors.contact}
            </p>
          )}
          <FormField
            id="c-message"
            label={t("form.message")}
            error={errors.message}
            className="sm:col-span-2"
          >
            <Textarea
              id="c-message"
              rows={5}
              value={message}
              placeholder={t("form.messagePlaceholder")}
              onChange={(e) => {
                setMessage(e.target.value);
                clearErrors("message");
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "c-message-error" : undefined}
            />
          </FormField>
          <div className="sm:col-span-2">
            <label
              htmlFor="c-consent"
              className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-foreground"
            >
              <input
                id="c-consent"
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  clearErrors("consent");
                }}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? "c-consent-error" : undefined}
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
            {errors.consent && (
              <p id="c-consent-error" role="alert" className="mt-1.5 text-sm text-destructive">
                {errors.consent}
              </p>
            )}
          </div>
          {/* Honeypot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -start-[9999px] top-auto h-px w-px overflow-hidden"
          >
            <label htmlFor="c-website">{t("form.honeypotLabel")}</label>
            <input
              id="c-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-3 sm:col-span-2">
            <Button type="submit" size="lg" disabled={pending} className="h-11 w-full rounded-full">
              {pending ? t("form.sending") : t("form.submitDirect")}
              {!pending && <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />}
            </Button>
            {whatsapp && (
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="h-11 w-full rounded-full"
                onClick={openWhatsApp}
              >
                {t("form.submitWhatsApp")}
              </Button>
            )}
          </div>
        </form>
      )}
    </FormPage>
  );
}
