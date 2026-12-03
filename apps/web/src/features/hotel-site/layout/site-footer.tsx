import { Link } from "@tanstack/react-router";
import { Cookie, Mail, Phone } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { policyMode } from "@/data/policies";
import { publicFact, publicValue } from "@/data/types";
import { isVisiblePagePath } from "@/lib/published";
import { cn } from "@/lib/utils";
import { openCookieConsentModal } from "@/lib/cookie-consent";

import { Container } from "../components/container";
import { LtrValue } from "../components/ltr-value";
import { RevealItem } from "../components/reveal";
import { useSiteCopy } from "../site-context-hooks";
import { type SiteNavItem } from "../header/nav-items";
import { FLOATING_SAFE_PADDING_BOTTOM } from "./floating-clearance";
import {
  PAYMENT_METHODS,
  buildFooterSocials,
  footerLegalItems,
  footerLinkColumns,
  type FooterLinkTitleKey,
  type FooterSocialId,
  type PaymentMethod,
  type PaymentMethodId,
} from "./footer-config";

const COPYRIGHT_YEAR = 2026;

const CARD_CLASS = "rounded-3xl border border-border bg-card p-6 shadow-soft md:p-8";

const CONTACT_LINK_CLASS =
  "inline-flex min-h-11 items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const CONTACT_ICON_CLASS =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-muted/60 text-brand-gold";

const SOCIAL_LINK_CLASS =
  "inline-flex size-10 items-center justify-center rounded-full border border-border/80 bg-background text-muted-foreground shadow-xs transition-all duration-200 hover:border-brand-gold/50 hover:text-brand-gold hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SOCIAL_STATIC_CLASS =
  "inline-flex size-10 cursor-default items-center justify-center rounded-full border border-border/60 bg-background/60 text-muted-foreground/60";

const PAYMENT_ITEM_CLASS = "inline-flex h-10 items-center justify-center";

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

function FooterColumn({
  title,
  items,
  className,
}: {
  title: string;
  items: readonly SiteNavItem[];
  className?: string;
}) {
  const { t: tNav } = useSiteCopy("nav");

  return (
    <div className={className}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
        {title}
      </p>
      <ul className="grid gap-0.5 text-sm">
        {items.map((item) => (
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

export function PaymentIcon({ method, label }: { method: PaymentMethod; label: string }) {
  return (
    <li role="listitem" className={PAYMENT_ITEM_CLASS}>
      <Tooltip>
        <TooltipTrigger asChild>
          <img
            src={method.logoSrc}
            alt={label}
            loading="lazy"
            decoding="async"
            tabIndex={0}
            className="max-h-6 w-auto max-w-12 object-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          />
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </li>
  );
}

export function SiteFooter() {
  const { t: tFooter } = useSiteCopy("footer");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tHotel } = useSiteCopy("hotel");

  const email = publicValue(hotel.contact.email);
  const landline = publicFact(hotel.contact.landline);

  const socials = buildFooterSocials(tBooking("whatsapp.prefix"));

  const socialLabels: Record<FooterSocialId, string> = {
    facebook: tFooter("facebook"),
    instagram: tFooter("instagram"),
    x: tFooter("x"),
    whatsapp: tFooter("whatsapp"),
  };

  const columnTitles: Record<FooterLinkTitleKey, string> = {
    quickLinks: tFooter("quickLinks"),
    bookAndContact: tFooter("bookAndContact"),
    more: tFooter("more"),
  };

  const methodLabels: Record<PaymentMethodId, string> = {
    cash: tFooter("paymentCash"),
    instapay: "InstaPay",
    paymob: "Paymob",
  };

  const renderedColumns = footerLinkColumns
    .map((column) => ({
      ...column,
      visibleItems: column.items.filter((item) => isVisiblePagePath(item.to, policyMode)),
    }))
    .filter((column) => column.visibleItems.length > 0);

  const visibleLegalItems = footerLegalItems.filter((item) =>
    isVisiblePagePath(item.to, policyMode),
  );

  const columnsGridClass =
    renderedColumns.length === 3
      ? "grid w-full grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 sm:max-w-2xl sm:mx-auto"
      : renderedColumns.length === 2
        ? "grid h-full grid-cols-2 content-center gap-x-6 gap-y-8"
        : "grid h-full grid-cols-1 content-center gap-y-8";

  return (
    <footer className={cn("relative bg-background pt-8 md:pt-10", FLOATING_SAFE_PADDING_BOTTOM)}>
      <Container>
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-stretch">
            <RevealItem index={0} className="h-full">
              <div className={cn(CARD_CLASS, "flex h-full flex-col")}>
                <LogoLockup />
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {tHotel("summary")}
                </p>

                <div className="mt-5 grid gap-1">
                  {landline && (
                    <a href={`tel:${landline.value}`} className={CONTACT_LINK_CLASS}>
                      <span className={CONTACT_ICON_CLASS}>
                        <Phone className="size-4" aria-hidden="true" />
                      </span>
                      <LtrValue>{landline.display}</LtrValue>
                    </a>
                  )}
                  {email && (
                    <a href={`mailto:${email}`} className={CONTACT_LINK_CLASS}>
                      <span className={CONTACT_ICON_CLASS}>
                        <Mail className="size-4" aria-hidden="true" />
                      </span>
                      <LtrValue className="min-w-0 break-all">{email}</LtrValue>
                    </a>
                  )}
                </div>

                <div className="mt-auto pt-6">
                  <p className="text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground rtl:tracking-normal">
                    {tFooter("stayInTouch")}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    {socials.map((social) => {
                      const label = socialLabels[social.id];
                      return social.href ? (
                        <a
                          key={social.id}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className={SOCIAL_LINK_CLASS}
                        >
                          <social.Icon />
                        </a>
                      ) : (
                        <span key={social.id} aria-label={label} className={SOCIAL_STATIC_CLASS}>
                          <social.Icon />
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </RevealItem>

            <RevealItem index={1} className="h-full">
              <div className={cn(CARD_CLASS, "h-full flex justify-center lg:items-center")}>
                <div className="w-full max-w-sm lg:max-w-2xl">
                  <div className={columnsGridClass}>
                    {renderedColumns.map((column) => (
                      <FooterColumn
                        key={column.id}
                        title={columnTitles[column.titleKey]}
                        items={column.visibleItems}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </RevealItem>
          </div>

          <RevealItem index={2}>
            <div className="grid gap-4 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-6">
              <nav
                aria-label={tFooter("policies")}
                className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:justify-start"
              >
                {visibleLegalItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="inline-flex min-h-9 items-center text-xs text-muted-foreground transition-colors hover:text-primary"
                  >
                    {tNav(item.key)}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={openCookieConsentModal}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary"
                >
                  <Cookie className="size-3.5" aria-hidden="true" />
                  <span>{tFooter("cookiePreferences")}</span>
                </button>
              </nav>

              <ul
                role="list"
                aria-label={tFooter("paymentMethods")}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {PAYMENT_METHODS.map((method) => (
                  <PaymentIcon key={method.id} method={method} label={methodLabels[method.id]} />
                ))}
              </ul>

              <p className="text-center text-xs text-muted-foreground sm:text-end">
                {tFooter("copyright", { year: COPYRIGHT_YEAR })} · {tFooter("rights")}
              </p>
            </div>
          </RevealItem>
        </div>
      </Container>
    </footer>
  );
}
