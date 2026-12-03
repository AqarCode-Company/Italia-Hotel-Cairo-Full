import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { hotel } from "@/data/hotel";
import { publicFact, publicValue } from "@/data/types";
import {
  validateContact,
  submitContactMessage,
  contactWhatsAppUrl,
  type ContactFormValues,
  type ContactField,
  type ContactIssue,
} from "@/lib/contact-flow";
import { useSiteCopy } from "../site-context-hooks";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<ContactField, string>>;

export function ContactPageSection() {
  const { t, locale } = useSiteCopy("contact");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const landline = publicFact(hotel.contact.landline);
  const email = publicValue(hotel.contact.email);
  const street = publicValue(hotel.address.street);
  const district = publicValue(hotel.address.district);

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

  const inputInvalid = (err: string | undefined) =>
    cn("h-11", err && "border-destructive focus-visible:ring-destructive");

  return (
    <Section id="contact" tone="secondary" standalone>
      <SectionHeading
        inverse
        level={1}
        title={t("title")}
        subtitle={t("subtitle")}
        eyebrow={t("eyebrow")}
        className="mb-8 md:mb-10"
      />
      <div className="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        {/* Contact details + map */}
        <div className="space-y-5 rounded-2xl border border-border/70 bg-card/60 p-6 md:p-8">
          {landline && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
                {t("phone")}
              </p>
              <a
                href={`tel:${landline.value}`}
                className="mt-1 block font-display text-xl font-semibold text-foreground hover:text-primary"
                dir="ltr"
              >
                {landline.display}
              </a>
            </div>
          )}
          {email && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
                {t("email")}
              </p>
              <a
                href={`mailto:${email}`}
                className="mt-1 block text-sm text-foreground hover:text-primary"
                dir="ltr"
              >
                {email}
              </a>
            </div>
          )}
          {(street ?? district) && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
                {t("address")}
              </p>
              <p className="mt-1 text-sm text-foreground">
                {[street, district].filter(Boolean).join(", ")}
              </p>
            </div>
          )}
          <Button asChild variant="outline" className="rounded-full">
            <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
              {t("openMaps")}
            </a>
          </Button>
          <div className="overflow-hidden rounded-xl border border-border">
            <iframe
              title={t("mapTitle")}
              src={hotel.geo.mapEmbedUrl}
              className="aspect-[4/3] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        {/* Message form */}
        <Card className="border-border/70 bg-card shadow-lift">
          <CardHeader className="px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
            <CardTitle className="font-display text-3xl">{t("formTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-7 sm:px-8 sm:pb-8">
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
                  <Button
                    type="button"
                    size="lg"
                    className="w-full rounded-full"
                    onClick={openWhatsApp}
                  >
                    {t("whatsappAlso")}
                    <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full rounded-full"
                  onClick={reset}
                >
                  {t("reset")}
                </Button>
              </div>
            ) : (
              <form
                className="relative grid gap-5 sm:grid-cols-2"
                onSubmit={handleSubmit}
                noValidate
              >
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
                    onChange={(e) => setGuestName(e.target.value)}
                    aria-invalid={Boolean(errors.guestName)}
                    className={inputInvalid(errors.guestName)}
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
                    onChange={(e) => setContactPhone(e.target.value)}
                    aria-invalid={Boolean(errors.contactPhone)}
                    className={inputInvalid(errors.contactPhone)}
                  />
                </FormField>
                <FormField id="c-email" label={t("form.email")} error={errors.contactEmail}>
                  <Input
                    id="c-email"
                    type="email"
                    value={contactEmail}
                    autoComplete="email"
                    placeholder={t("form.emailPlaceholder")}
                    onChange={(e) => setContactEmail(e.target.value)}
                    aria-invalid={Boolean(errors.contactEmail)}
                    className={inputInvalid(errors.contactEmail)}
                  />
                </FormField>
                {errors.contact && (
                  <p role="alert" className="text-sm text-destructive sm:col-span-2">
                    {errors.contact}
                  </p>
                )}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="c-message"
                    className="mb-1.5 block text-sm font-medium leading-none"
                  >
                    {t("form.message")}
                  </label>
                  <Textarea
                    id="c-message"
                    rows={5}
                    value={message}
                    placeholder={t("form.messagePlaceholder")}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    className="min-h-28"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-sm text-destructive">
                      {errors.message}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="c-consent"
                    className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-foreground"
                  >
                    <input
                      id="c-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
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
                    <p
                      id="c-consent-error"
                      role="alert"
                      className="mt-1.5 text-sm text-destructive"
                    >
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
                  <Button
                    type="submit"
                    size="lg"
                    disabled={pending}
                    className="h-11 w-full rounded-full"
                  >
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
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
