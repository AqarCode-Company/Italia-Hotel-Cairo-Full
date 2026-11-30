export const navItems = [
  { id: "home", key: "home", to: "/", primary: false },
  { id: "rooms", key: "rooms", to: "/rooms", primary: true },
  { id: "amenities", key: "amenities", to: "/amenities", primary: true },
  { id: "gallery", key: "gallery", to: "/gallery", primary: false },
  { id: "location", key: "location", to: "/location", primary: true },
  { id: "reviews", key: "reviews", to: "/reviews", primary: false },
  { id: "faq", key: "faq", to: "/faq", primary: false },
  { id: "contact", key: "contact", to: "/contact", primary: true },
] as const;

export type SiteNavItem = (typeof navItems)[number];
export type SiteNavKey = SiteNavItem["id"];
