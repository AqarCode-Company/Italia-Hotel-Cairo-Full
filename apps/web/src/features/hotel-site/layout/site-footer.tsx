import { Link } from "@tanstack/react-router";
import { logo } from "@/data/gallery";
import { FACEBOOK_URL, hotel } from "@/data/hotel";
import { policyMode } from "@/data/policies";
import { publicValue } from "@/data/types";
import { isVisiblePagePath } from "@/lib/published";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useSiteCopy } from "../site-context";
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
          <span className="mt-1 block truncate text-[0.62rem] font-semibold uppercase tracking-eyebrow text-muted-foreground">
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
      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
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
    <footer className="bg-background pb-40 pt-12 md:pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 border-b border-border pb-9 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <LogoLockup />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {tHotel("address")}
            </p>
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
              {publicValue(hotel.social.facebook) && (
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={tFooter("facebook")}
                  className="flex min-h-11 items-center hover:text-primary"
                >
                  {tFooter("facebook")}
                </a>
              )}
              <a
                href={`tel:${hotel.contact.landline.value}`}
                className="inline-flex min-h-11 items-center hover:text-primary"
              >
                {hotel.contact.landline.display}
              </a>
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex min-h-11 items-center break-all hover:text-primary"
                >
                  {email}
                </a>
              )}
              {whatsapp && (
                <a
                  href={buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center hover:text-primary"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>
          <FooterColumn title={tFooter("quickLinks")} items={footerExploreItems} />
          <FooterColumn title={tFooter("information")} items={footerInfoItems} />
          <FooterColumn title={tFooter("policies")} items={legalNavItems} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pt-4">
          <p className="text-xs text-muted-foreground">
            {tFooter("copyright", { year: COPYRIGHT_YEAR })} · {tFooter("rights")}
          </p>
          <div className="flex flex-wrap items-center gap-x-4">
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
          </div>
        </div>
      </div>
    </footer>
  );
}
