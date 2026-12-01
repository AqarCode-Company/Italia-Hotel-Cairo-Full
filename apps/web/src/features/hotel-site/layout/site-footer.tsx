import { Link } from "@tanstack/react-router";
import { Banknote, Cookie, CreditCard, Mail, Phone, Zap } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { logo } from "@/data/gallery";
import { FACEBOOK_URL, hotel } from "@/data/hotel";
import { policyMode } from "@/data/policies";
import { publicValue } from "@/data/types";
import { isVisiblePagePath } from "@/lib/published";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { openCookieConsentModal } from "../components/cookie-consent";
import { Container } from "../components/container";
import { useSiteCopy } from "../site-context";
import { FLOATING_SAFE_PADDING_BOTTOM } from "./floating-clearance";
import {
  footerExploreItems,
  footerInfoItems,
  legalNavItems,
  type SiteNavItem,
} from "../header/nav-items";

function LogoLockup({ compact = false }: { compact?: boolean }) {
  const { t: tA11y, locale } = useSiteCopy("a11y");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tFooter } = useSiteCopy("footer");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tBooking } = useSiteCopy("booking");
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
        <span className="block truncate font-display text-lg font-bold leading-none text-foreground">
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

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  const { t: tA11y, locale } = useSiteCopy("a11y");
  const { t: tFooter } = useSiteCopy("footer");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tHotel } = useSiteCopy("hotel");
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const email = publicValue(hotel.contact.email);
  const bottomLinks = legalNavItems.filter(
    (item) => item.id === "privacy" || item.id === "terms" || item.id === "cookies",
  );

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
          className="block whitespace-nowrap text-center font-display text-[clamp(2.25rem,9.2vw,10rem)] font-bold leading-none tracking-tight text-foreground/[0.045]"
        >
          {hotel.name}
        </span>
      </div>
      <Container className="relative">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-b border-border pb-9 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <LogoLockup />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {tHotel("address")}
            </p>
            <TooltipProvider delayDuration={180}>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {publicValue(hotel.social.facebook) && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={FACEBOOK_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={tFooter("facebook")}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft"
                      >
                        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.4v8h3.1z" />
                        </svg>
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>{tFooter("facebook")}</TooltipContent>
                  </Tooltip>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={`tel:${hotel.contact.landline.value}`}
                      aria-label={hotel.contact.landline.display}
                      className="inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft"
                    >
                      <Phone className="size-4" aria-hidden="true" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent dir="ltr">{hotel.contact.landline.display}</TooltipContent>
                </Tooltip>
                {email && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={`mailto:${email}`}
                        aria-label={email}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft"
                      >
                        <Mail className="size-4" aria-hidden="true" />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent dir="ltr">{email}</TooltipContent>
                  </Tooltip>
                )}
                {whatsapp && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={tFooter("whatsapp")}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-card text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft"
                      >
                        <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.4-5.1-4.6-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.6.3.6.9 2.1 1 2.3.1.2.1.4 0 .6-.1.2-.2.4-.3.5l-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.8.9 2.1 1 .3.2.5.2.6.4.1.2.1.9-.1 1.5z" />
                        </svg>
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>{tFooter("whatsapp")}</TooltipContent>
                  </Tooltip>
                )}
              </div>
            </TooltipProvider>
          </div>
          <FooterColumn title={tFooter("quickLinks")} items={footerExploreItems} />
          <FooterColumn title={tFooter("information")} items={footerInfoItems} />
          <FooterColumn title={tFooter("policies")} items={legalNavItems} />
        </div>
        <div className="flex flex-col items-center justify-between gap-4 pt-5 md:flex-row">
          <p className="text-center text-xs text-muted-foreground md:text-start">
            {tFooter("copyright", { year: COPYRIGHT_YEAR })} · {tFooter("rights")}
          </p>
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
                    className="inline-flex size-9 cursor-default items-center justify-center rounded-xl border border-border/80 bg-card text-brand-gold shadow-xs transition-colors hover:border-brand-gold/50"
                  >
                    <Banknote className="size-4" aria-hidden="true" />
                  </span>
                </TooltipTrigger>
                <TooltipContent>{tFooter("paymentCash")}</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    aria-label="InstaPay"
                    className="inline-flex size-9 cursor-default items-center justify-center rounded-xl border border-border/80 bg-card text-brand-gold shadow-xs transition-colors hover:border-brand-gold/50"
                  >
                    <Zap className="size-4" aria-hidden="true" />
                  </span>
                </TooltipTrigger>
                <TooltipContent dir="ltr">InstaPay</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    aria-label="Paymob"
                    className="inline-flex size-9 cursor-default items-center justify-center rounded-xl border border-border/80 bg-card text-primary shadow-xs transition-colors hover:border-brand-gold/50"
                  >
                    <CreditCard className="size-4" aria-hidden="true" />
                  </span>
                </TooltipTrigger>
                <TooltipContent dir="ltr">Paymob</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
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
      </Container>
    </footer>
  );
}
