import { useEffect, useRef, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Mail, Phone } from "lucide-react";
import { photoByKey } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { ScrollPanel } from "@/components/ui/scroll-panel";
import { publicFact, publicValue } from "@/data/types";
import { isVisiblePagePath } from "@/lib/published";
import { photoSurface, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { Container } from "../components/container";
import { LtrValue } from "../components/ltr-value";
import { SkeletonImage } from "../components/skeleton-image";
import { useSiteCopy } from "../site-context-hooks";

/**
 * Layout for the information pages: about, reviews, FAQ and policies.
 *
 * xl+:  links | content | photo
 * lg:   links | content
 * <lg:  scrollable link bar above the content
 *
 * The two side panels fill the viewport below the sticky header. Their 100px
 * offset is the header (76px) plus a 24px gap, and 24px stays free underneath.
 */
const SIDE_PANEL = "sticky top-25 h-[calc(100dvh-7.75rem)]";

/** Portrait photos only: a landscape one loses its subject in a tall panel. */
const PAGE_SIDE_IMAGES: Readonly<Record<string, string>> = {
  about: "room-single",
  reviews: "double-balcony",
  faq: "corridor",
  "how-to-book": "double-balcony",
  "hotel-policies": "triple",
  cancellation: "room-single",
  privacy: "corridor",
  terms: "room-vanity",
  cookies: "double-balcony-desk",
  accessibility: "corridor",
  "legal-notice": "double-balcony",
};

const NAV_GROUPS = [
  {
    titleKey: "groupStay",
    links: [
      { to: "/how-to-book", labelKey: "howToBook" },
      { to: "/hotel-policies", labelKey: "hotelPolicies" },
      { to: "/cancellation", labelKey: "cancellation" },
      { to: "/faq", labelKey: "faq" },
    ],
  },
  {
    titleKey: "groupHotel",
    links: [
      { to: "/about", labelKey: "about" },
      { to: "/reviews", labelKey: "reviews" },
    ],
  },
  {
    titleKey: "groupLegal",
    links: [
      { to: "/privacy", labelKey: "privacy" },
      { to: "/terms", labelKey: "terms" },
      { to: "/cookies", labelKey: "cookies" },
      { to: "/accessibility", labelKey: "accessibility" },
      { to: "/legal-notice", labelKey: "legalNotice" },
    ],
  },
] as const;

type PageLink = (typeof NAV_GROUPS)[number]["links"][number];

function SecondaryNavLink({ link, className }: { link: PageLink; className: string }) {
  const { t: tNav } = useSiteCopy("nav");
  return (
    <Link
      to={link.to}
      className={cn(
        "flex items-center text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-primary/10 aria-[current=page]:font-semibold aria-[current=page]:text-primary",
        className,
      )}
    >
      {tNav(link.labelKey)}
    </Link>
  );
}

function SidebarContact() {
  const { t: tNav } = useSiteCopy("nav");
  const landline = publicFact(hotel.contact.landline);
  const email = publicValue(hotel.contact.email);
  const rowClass =
    "flex min-h-8 items-center gap-1.5 text-[0.6875rem] text-foreground transition-colors hover:text-primary";
  return (
    <div className="mt-3 shrink-0 rounded-xl bg-muted/60 p-3">
      <p className="mb-1 text-sm font-semibold">{tNav("help")}</p>
      {landline && (
        <a href={`tel:${landline.value}`} className={rowClass}>
          <Phone className="size-3.5 shrink-0 text-brand-gold" aria-hidden="true" />
          <LtrValue>{landline.display}</LtrValue>
        </a>
      )}
      {email && (
        <a href={`mailto:${email}`} className={rowClass}>
          <Mail className="size-3.5 shrink-0 text-brand-gold" aria-hidden="true" />
          <LtrValue className="min-w-0 break-all">{email}</LtrValue>
        </a>
      )}
    </div>
  );
}

/** Keeps the current page's link in view: the bar is wider than a phone. */
function MobileNav({ links, label }: { links: readonly PageLink[]; label: string }) {
  const navRef = useRef<HTMLElement | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label={label}
      className="relative -mx-4 overflow-x-auto px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden"
    >
      <ul className="flex w-max gap-1.5 whitespace-nowrap">
        {links.map((link) => (
          <li key={link.to}>
            <SecondaryNavLink link={link} className="min-h-11 rounded-full px-4" />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SecondaryLayout({ pageKey, children }: { pageKey: string; children: ReactNode }) {
  const { t: tNav } = useSiteCopy("nav");
  const { t: tA11y } = useSiteCopy("a11y");
  const groups = NAV_GROUPS.map((group) => ({
    titleKey: group.titleKey,
    links: (group.links as readonly PageLink[]).filter((link) => isVisiblePagePath(link.to)),
  })).filter((group) => group.links.length > 0);
  const sideImage = photoByKey(PAGE_SIDE_IMAGES[pageKey] ?? "");
  const navLabel = tA11y("secondaryNavigation");

  return (
    <Container className="pb-20 md:pb-28 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8 lg:pt-6 xl:grid-cols-[14rem_minmax(0,1fr)_13rem]">
      <aside className="hidden lg:block">
        <ScrollPanel className={cn(surface, SIDE_PANEL, "p-3")} footer={<SidebarContact />}>
          <nav aria-label={navLabel}>
            {groups.map((group) => (
              <div key={group.titleKey} className="mb-2 last:mb-0">
                <p className="px-3 pb-1 pt-1.5 text-xs text-muted-foreground/80">
                  {tNav(group.titleKey)}
                </p>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <SecondaryNavLink
                        link={link}
                        className="min-h-8 rounded-lg px-3 tall:min-h-11"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </ScrollPanel>
      </aside>

      <MobileNav links={groups.flatMap((group) => group.links)} label={navLabel} />

      <div className="min-w-0 pt-6 md:pt-10 lg:pt-14">{children}</div>

      {sideImage && (
        <aside className="hidden xl:block" aria-hidden="true">
          <div className={cn(photoSurface, SIDE_PANEL)}>
            <SkeletonImage
              url={sideImage.url}
              usage="editorial"
              alt=""
              width="900"
              height="1600"
              className="size-full object-cover"
            />
          </div>
        </aside>
      )}
    </Container>
  );
}
