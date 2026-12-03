import type { ComponentType } from "react";

import { FACEBOOK_URL, INSTAGRAM_URL, X_URL, hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";

import { allPageRoutes, legalNavItems, type SiteNavItem } from "../header/nav-items";
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
  XIcon,
  type FooterIconProps,
} from "./footer-icons";

export type FooterSocialId = "facebook" | "instagram" | "x" | "whatsapp";

export interface FooterSocialEntry {
  id: FooterSocialId;
  href: string | null;
  Icon: ComponentType<FooterIconProps>;
}

/**
 * One config place for the four social entries. A null `href` renders as a
 * non-clickable, non-focusable icon. Order matches the prompt: facebook,
 * whatsapp, instagram, x.
 */
export function buildFooterSocials(whatsappPrefix: string): readonly FooterSocialEntry[] {
  const facebook = publicValue(hotel.social.facebook);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  return [
    { id: "facebook", href: facebook ? FACEBOOK_URL : null, Icon: FacebookIcon },
    {
      id: "whatsapp",
      href: whatsapp ? buildWhatsAppLink(whatsapp, whatsappPrefix) : null,
      Icon: WhatsAppIcon,
    },
    { id: "instagram", href: INSTAGRAM_URL, Icon: InstagramIcon },
    { id: "x", href: X_URL, Icon: XIcon },
  ];
}

export type FooterLinkTitleKey = "quickLinks" | "bookAndContact" | "more";

export interface FooterLinkColumn {
  id: string;
  titleKey: FooterLinkTitleKey;
  items: readonly SiteNavItem[];
}

/** Pages that are already listed in the secondary-page sidebar or header. */
export const FOOTER_EXCLUDED_PATHS = [] as const;

function pickByPath(items: readonly SiteNavItem[], paths: readonly string[]): SiteNavItem[] {
  const byPath = new Map<string, SiteNavItem>(items.map((item) => [item.to, item]));
  return paths.flatMap((path) => {
    const item = byPath.get(path);
    return item ? [item] : [];
  });
}

const allItems = [...allPageRoutes] as SiteNavItem[];

/**
 * Three columns, max 5 links each, no duplicates.
 *
 * Col 1 Explore : Home → Rooms → Booking → About → Contact
 * Col 2 Helps   : How to Book → Hotel Policies → Terms → Cancellation → Legal Notice
 * Col 3 More    : Reviews → FAQ → Location → Cookies → Accessibility
 */
export const footerLinkColumns: readonly FooterLinkColumn[] = [
  {
    id: "explore",
    titleKey: "quickLinks",
    items: pickByPath(allItems, ["/", "/rooms", "/booking", "/about", "/contact"]),
  },
  {
    id: "helps",
    titleKey: "bookAndContact",
    items: pickByPath(allItems, [
      "/how-to-book",
      "/hotel-policies",
      "/terms",
      "/cancellation",
      "/legal-notice",
    ]),
  },
  {
    id: "more",
    titleKey: "more",
    items: pickByPath(allItems, [
      "/reviews",
      "/faq",
      "/location",
      "/cookies",
      "/accessibility",
    ]),
  },
];

/**
 * Legal links shown in the slim bottom bar. The cookies *page* is intentionally
 * absent; the consent settings open from a button instead.
 */
export const footerLegalItems: readonly SiteNavItem[] = pickByPath(legalNavItems, [
  "/privacy",
  "/terms",
]);

export type PaymentMethodId = "cash" | "instapay" | "paymob";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  /** Official, licensed logo supplied by the owner. */
  logoSrc: string;
}

/**
 * Confirmed methods only, each with the owner-supplied official logo. The
 * footer shows the logos as icon tiles with the payment name on hover/focus.
 */
export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  { id: "cash", label: "Cash", logoSrc: "/images/payments/cash-logo.png" },
  { id: "instapay", label: "InstaPay", logoSrc: "/images/payments/instapay-logo.png" },
  { id: "paymob", label: "Paymob", logoSrc: "/images/payments/paymob-logo.png" },
];
