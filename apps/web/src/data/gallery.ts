import logoCrest from "@/assets/italia-logo-crest.asset.json";
import room1 from "@/assets/italia-room-1.asset.json";
import roomBeds1 from "@/assets/italia-room-beds-1.asset.json";
import roomBeds2 from "@/assets/italia-room-beds-2.asset.json";
import roomBeds3 from "@/assets/italia-room-beds-3.asset.json";
import roomTriple from "@/assets/italia-room-triple.asset.json";

export type GalleryKind =
  "exterior" | "room" | "beds" | "food" | "facilities" | "details" | "skyline";

export interface GalleryImage {
  key: string;
  url: string;
  kind: GalleryKind;
  rights: "unconfirmed";
}

export const gallery: GalleryImage[] = [
  {
    key: "hero-exterior",
    url: "/images/hero-exterior.webp",
    kind: "exterior",
    rights: "unconfirmed",
  },
  { key: "room-triple", url: roomTriple.url, kind: "room", rights: "unconfirmed" },
  { key: "room-1", url: room1.url, kind: "room", rights: "unconfirmed" },
  { key: "room-beds-1", url: roomBeds1.url, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-2", url: roomBeds2.url, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-3", url: roomBeds3.url, kind: "beds", rights: "unconfirmed" },
  { key: "breakfast", url: "/images/breakfast.webp", kind: "food", rights: "unconfirmed" },
  { key: "food-2", url: "/images/food-2.webp", kind: "food", rights: "unconfirmed" },
  { key: "details-1", url: "/images/details-1.webp", kind: "details", rights: "unconfirmed" },
  {
    key: "facilities-1",
    url: "/images/facilities-1.webp",
    kind: "facilities",
    rights: "unconfirmed",
  },
  { key: "skyline", url: "/images/skyline.webp", kind: "skyline", rights: "unconfirmed" },
  { key: "exterior-2", url: "/images/exterior-2.webp", kind: "exterior", rights: "unconfirmed" },
];

export const logo = {
  url: logoCrest.url,
  rights: "unconfirmed" as const,
};

export function photoByKey(key: string): GalleryImage | undefined {
  return gallery.find((image) => image.key === key);
}
