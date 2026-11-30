export const navItems = [
  { id: "home", key: "home", to: "/" },
  { id: "rooms", key: "rooms", to: "/rooms" },
  { id: "amenities", key: "amenities", to: "/amenities" },
  { id: "gallery", key: "gallery", to: "/gallery" },
  { id: "location", key: "location", to: "/location" },
  { id: "reviews", key: "reviews", to: "/reviews" },
  { id: "faq", key: "faq", to: "/faq" },
  { id: "contact", key: "contact", to: "/contact" },
] as const;

export type SiteNavItem = (typeof navItems)[number];
export type SiteNavKey = SiteNavItem["id"];
