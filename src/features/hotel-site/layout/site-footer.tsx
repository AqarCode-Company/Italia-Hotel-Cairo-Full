import { Link } from "@tanstack/react-router";
import { logo } from "@/data/gallery";

import { hotel } from "@/data/hotel";

import { publicValue } from "@/data/types";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context";

import { LanguageButton, ThemeButton } from "../header/header-actions";
import { navItems } from "../header/nav-items";

function LogoLockup({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useSiteCopy();
  return (
    <Link to="/" className="inline-flex min-w-0 items-center gap-3" aria-label={t("aria.logo")}>
      <img
        className="h-11 w-11 shrink-0 rounded-full object-cover"
        src={logo.url}
        alt={logo.alt[locale]}
        width="44"
        height="44"
      />
      <span className="min-w-0">
        <span className="block truncate font-display text-lg font-bold leading-none text-foreground">
          {hotel.name}
        </span>
        {!compact && (
          <span className="mt-1 block truncate text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {t("footer.locationLabel")}
          </span>
        )}
      </span>
    </Link>
  );
}

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  const { t, locale } = useSiteCopy();
  const whatsapp = publicValue(hotel.contact.whatsapp);
  return (
    <footer className="bg-background pb-24 pt-12 md:pb-10">
      <div className="hotel-container px-4 sm:px-6 lg:px-0">
        <div className="grid gap-10 border-b border-border pb-9 md:grid-cols-3">
          <div>
            <LogoLockup />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              {hotel.address.localized[locale]}
            </p>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {t("footer.quickLinks")}
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {navItems.slice(1).map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  {t(`nav.${item.key}`)}
                </Link>
              ))}
            </div>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              {t("sections.contact.title")}
            </p>
            {hotel.contact.landline && (
              <a href={`tel:${hotel.contact.landline.value}`} className="block hover:text-primary">
                {hotel.contact.landline.display}
              </a>
            )}
            {publicValue(hotel.contact.email) && (
              <a
                href={`mailto:${publicValue(hotel.contact.email)}`}
                className="block break-all hover:text-primary"
              >
                {publicValue(hotel.contact.email)}
              </a>
            )}
            {whatsapp && (
              <a
                href={buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill"))}
                target="_blank"
                rel="noreferrer"
                className="block hover:text-primary"
              >
                WhatsApp
              </a>
            )}
            <div className="flex items-center gap-2 pt-2">
              <LanguageButton />
              <ThemeButton />
            </div>
          </div>
        </div>
        <p className="pt-5 text-xs text-muted-foreground">
          {t("footer.copyright", { year: COPYRIGHT_YEAR })} · {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
