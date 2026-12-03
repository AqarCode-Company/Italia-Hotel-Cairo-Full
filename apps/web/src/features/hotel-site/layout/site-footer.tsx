import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";
import { Banknote, Cookie, CreditCard, Mail, Phone, Zap } from "lucide-react";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { logo } from "@/data/gallery";
import { FACEBOOK_URL, hotel } from "@/data/hotel";
import { policyMode } from "@/data/policies";
import { publicFact, publicValue } from "@/data/types";
import { isVisiblePagePath } from "@/lib/published";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { openCookieConsentModal } from "@/lib/cookie-consent";

import { Container } from "../components/container";
import { useSiteCopy } from "../site-context-hooks";
import { FLOATING_SAFE_PADDING_BOTTOM } from "./floating-clearance";
import {
  footerExploreItems,
  footerInfoItems,
  legalNavItems,
  type SiteNavItem,
} from "../header/nav-items";

const COPYRIGHT_YEAR = 2026;

const CARD_CLASS =
  "relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-soft md:p-8";

const CONTACT_LINK_CLASS =
  "inline-flex min-h-10 items-center gap-2.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SOCIAL_LINK_CLASS =
  "inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-background text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SOCIAL_STATIC_CLASS =
  "inline-flex size-10 cursor-default items-center justify-center rounded-full border border-border/60 bg-background/60 text-muted-foreground/60";

const PAYMENT_CHIP_CLASS =
  "inline-flex cursor-default items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs";

function LogoLockup({ compact = false }: { compact?: boolean }) {
  const { t: tA11y } = useSiteCopy("a11y");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tHotel } = useSiteCopy("hotel");
  return (
    <Link to="/" className="inline-flex min-w-0 items-center gap-3" aria-label={tA11y("logo")}>
      <img
        className="h-11 w-11 shrink-0 rounded-full object-cover"
        src={logo.url}
        alt={tGallery("logo.alt")}
        width="44"
        height="44"
      />
      <span className="min-w-0">
        <span className="block truncate font-display text-lg font-bold leading-none text-foreground rtl:font-body">
          {hotel.name}
        </span>
        {!compact && (
          <span className="mt-1 block truncate text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
            {tHotel("locationLabel")}
          </span>
        )}
      </span>
    </Link>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.6.3.6.9 2.1 1 2.3.1.2.1.4 0 .6-.1.2-.2.4-.3.5l-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.8.9 2.1 1 .3.2.5.2.6.4.1.2.1.9-.1 1.5z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

function FooterColumn({ title, items }: { title: string; items: readonly SiteNavItem[] }) {
  const { t: tNav } = useSiteCopy("nav");
  const visible = items.filter((item) => isVisiblePagePath(item.to, policyMode));
  if (visible.length === 0) return null;
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
        {title}
      </p>
      <ul className="grid gap-0.5 text-sm">
        {visible.map((item) => (
          <li key={item.id}>
            <Link
              to={item.to}
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-primary"
            >
              {tNav(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface SocialItem {
  key: string;
  label: string;
  href?: string;
  icon: ReactNode;
}

export function SiteFooter() {
  const { t: tFooter } = useSiteCopy("footer");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tHotel } = useSiteCopy("hotel");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const email = publicValue(hotel.contact.email);
  const landline = publicFact(hotel.contact.landline);
  const bottomLinks = legalNavItems.filter(
    (item) => item.id === "privacy" || item.id === "terms" || item.id === "cookies",
  );

  const socials: SocialItem[] = [];
  if (publicValue(hotel.social.facebook)) {
    socials.push({
      key: "facebook",
      label: tFooter("facebook"),
      href: FACEBOOK_URL,
      icon: <FacebookIcon />,
    });
  }
  if (whatsapp) {
    socials.push({
      key: "whatsapp",
      label: tFooter("whatsapp"),
      href: buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix")),
      icon: <WhatsAppIcon />,
    });
  }
  socials.push({ key: "instagram", label: tFooter("instagram"), icon: <InstagramIcon /> });
  socials.push({ key: "x", label: tFooter("x"), icon: <XIcon /> });

  return (
    <footer
      className={cn(
        "relative overflow-hidden bg-background pt-14 md:pt-16",
        FLOATING_SAFE_PADDING_BOTTOM,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden px-4"
      >
        <span
          dir="ltr"
          className="block whitespace-nowrap text-center font-display text-[clamp(2.25rem,9.2vw,10rem)] font-bold leading-none tracking-tight text-foreground/[0.045] rtl:font-body"
        >
          {hotel.name}
        </span>
      </div>

      <Container className="relative">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.55fr)]">
          <div className={cn(CARD_CLASS, "flex flex-col")}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-12 -top-12 size-44 rounded-full bg-brand-gold/10 blur-2xl"
            />
            <div className="relative flex flex-1 flex-col">
              <LogoLockup />
              <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
                {tHotel("address")}
              </p>

              <p className="mt-6 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
                {tFooter("bookAndContact")}
              </p>
              <ul className="mt-2 grid gap-1">
                {landline && (
                  <li>
                    <a href={`tel:${landline.value}`} className={CONTACT_LINK_CLASS}>
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/60 text-brand-gold">
                        <Phone className="size-3.5" aria-hidden="true" />
                      </span>
                      <span dir="ltr">{landline.display}</span>
                    </a>
                  </li>
                )}
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className={CONTACT_LINK_CLASS}>
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/60 text-brand-gold">
                        <Mail className="size-3.5" aria-hidden="true" />
                      </span>
                      <span dir="ltr" className="truncate">
                        {email}
                      </span>
                    </a>
                  </li>
                )}
                {whatsapp && (
                  <li>
                    <a
                      href={buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))}
                      target="_blank"
                      rel="noreferrer"
                      className={CONTACT_LINK_CLASS}
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/60 text-brand-gold">
                        <WhatsAppIcon />
                      </span>
                      <span>{tFooter("whatsapp")}</span>
                    </a>
                  </li>
                )}
              </ul>

              <p className="mt-6 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
                {tFooter("stayInTouch")}
              </p>
              <TooltipProvider delayDuration={180}>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {socials.map((social) =>
                    social.href ? (
                      <Tooltip key={social.key}>
                        <TooltipTrigger asChild>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={social.label}
                            className={SOCIAL_LINK_CLASS}
                          >
                            {social.icon}
                          </a>
                        </TooltipTrigger>
                        <TooltipContent>{social.label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      <Tooltip key={social.key}>
                        <TooltipTrigger asChild>
                          <span
                            tabIndex={0}
                            aria-label={social.label}
                            className={SOCIAL_STATIC_CLASS}
                          >
                            {social.icon}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{social.label}</TooltipContent>
                      </Tooltip>
                    ),
                  )}
                </div>
              </TooltipProvider>
            </div>
          </div>

          <div className={CARD_CLASS}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-3">
              <FooterColumn title={tFooter("quickLinks")} items={footerExploreItems} />
              <FooterColumn title={tFooter("information")} items={footerInfoItems} />
              <FooterColumn title={tFooter("policies")} items={legalNavItems} />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 rounded-3xl border border-border/70 bg-card/70 px-5 py-4 shadow-soft backdrop-blur-sm md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
            <p className="text-center text-xs text-muted-foreground md:text-start">
              {tFooter("copyright", { year: COPYRIGHT_YEAR })} · {tFooter("rights")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4">
              {bottomLinks
                .filter((item) => isVisiblePagePath(item.to, policyMode))
                .map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="inline-flex min-h-11 items-center text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    {tNav(item.key)}
                  </Link>
                ))}
              <button
                type="button"
                onClick={openCookieConsentModal}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
              >
                <Cookie className="size-3.5" aria-hidden="true" />
                <span>{tFooter("cookiePreferences")}</span>
              </button>
            </div>
          </div>

          <TooltipProvider delayDuration={180}>
            <div
              aria-label={tFooter("paymentMethods")}
              className="flex flex-wrap items-center justify-center gap-2"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    aria-label={tFooter("paymentCash")}
                    className={PAYMENT_CHIP_CLASS}
                  >
                    <Banknote className="size-4 text-brand-gold" aria-hidden="true" />
                    <span>{tFooter("paymentCash")}</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent>{tFooter("paymentCash")}</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} aria-label="InstaPay" className={PAYMENT_CHIP_CLASS}>
                    <Zap className="size-4 text-brand-gold" aria-hidden="true" />
                    <span dir="ltr">InstaPay</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent dir="ltr">InstaPay</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span tabIndex={0} aria-label="Paymob" className={PAYMENT_CHIP_CLASS}>
                    <CreditCard className="size-4 text-primary" aria-hidden="true" />
                    <span dir="ltr">Paymob</span>
                  </span>
                </TooltipTrigger>
                <TooltipContent dir="ltr">Paymob</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        </div>
      </Container>
    </footer>
  );
}
