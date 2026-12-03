/** Header links: exactly 3 primary items — the site-menu test asserts this count. */
export const primaryNavItems = [
  { id: "rooms", key: "rooms", to: "/rooms" },
  { id: "about", key: "about", to: "/about" },
  { id: "contact", key: "contact", to: "/contact" },
] as const;

/** Reference pages in the footer's Explore column. */
export const footerExploreItems = [
  { id: "rooms", key: "rooms", to: "/rooms" },
  { id: "amenities", key: "amenities", to: "/amenities" },
  { id: "location", key: "location", to: "/location" },
  { id: "reviews", key: "reviews", to: "/reviews" },
  { id: "faq", key: "faq", to: "/faq" },
  { id: "booking", key: "booking", to: "/booking" },
  { id: "contact", key: "contact", to: "/contact" },
] as const;

/** Trust and information pages in the footer. */
export const footerInfoItems = [
  { id: "about", key: "about", to: "/about" },
  { id: "how-to-book", key: "howToBook", to: "/how-to-book" },
  { id: "hotel-policies", key: "hotelPolicies", to: "/hotel-policies" },
] as const;

/** Legal and policy pages in the footer. */
export const legalNavItems = [
  { id: "privacy", key: "privacy", to: "/privacy" },
  { id: "terms", key: "terms", to: "/terms" },
  { id: "cancellation", key: "cancellation", to: "/cancellation" },
  { id: "cookies", key: "cookies", to: "/cookies" },
  { id: "accessibility", key: "accessibility", to: "/accessibility" },
  { id: "legal-notice", key: "legalNotice", to: "/legal-notice" },
] as const;

/** Every generated page route. Used by the sitemap and SEO lookup. */
export const allPageRoutes = [
  { id: "home", key: "home", to: "/" },
  ...footerExploreItems,
  ...footerInfoItems,
  ...legalNavItems,
] as const;

export type SiteNavItem = (typeof allPageRoutes)[number];
export type SiteNavKey = SiteNavItem["id"];
