import logoCrest from "@/assets/italia-logo-crest.asset.json";
import room1 from "@/assets/italia-room-1.asset.json";
import roomBeds1 from "@/assets/italia-room-beds-1.asset.json";
import roomBeds2 from "@/assets/italia-room-beds-2.asset.json";
import roomBeds3 from "@/assets/italia-room-beds-3.asset.json";
import roomTriple from "@/assets/italia-room-triple.asset.json";
import type { LocalizedText } from "./types";

/**
 * Photos are vendored into public/images so the site never depends on
 * Lovable's /__l5e proxy or third-party hotlinking. Image rights are still
 * unconfirmed and must be replaced with the hotel's original photography
 * before launch.
 */
export type GalleryKind =
  "exterior" | "room" | "beds" | "food" | "facilities" | "details" | "skyline";

export interface GalleryImage {
  key: string;
  url: string;
  alt: LocalizedText;
  kind: GalleryKind;
  rights: "unconfirmed";
}

export const gallery: GalleryImage[] = [
  {
    key: "hero-exterior",
    url: "/images/hero-exterior.webp",
    alt: {
      en: "Historic corner building at 45 Champollion Road, Downtown Cairo - the hotel is on the 6th floor",
      ar: "العمارة التاريخية على ناصية 45 شارع شامبليون وسط البلد - الفندق في الدور السادس",
    },
    kind: "exterior",
    rights: "unconfirmed",
  },
  {
    key: "room-triple",
    url: roomTriple.url,
    alt: {
      en: "Triple room with three beds, TV and air conditioning",
      ar: "غرفة تريبل بثلاثة سراير وتلفزيون وتكييف",
    },
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-1",
    url: room1.url,
    alt: {
      en: "Guest room with beds and television",
      ar: "غرفة نزلاء بسراير وتلفزيون",
    },
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-1",
    url: roomBeds1.url,
    alt: {
      en: "Guest room bed detail",
      ar: "تفاصيل سرير في غرفة النزلاء",
    },
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-2",
    url: roomBeds2.url,
    alt: {
      en: "Guest room beds",
      ar: "سراير غرفة النزلاء",
    },
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-3",
    url: roomBeds3.url,
    alt: {
      en: "Room bed arrangement",
      ar: "ترتيب سراير الغرفة",
    },
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "breakfast",
    url: "/images/breakfast.webp",
    alt: {
      en: "Egyptian breakfast served at the hotel",
      ar: "الفطار المصري اللي بيتقدم في الفندق",
    },
    kind: "food",
    rights: "unconfirmed",
  },
  {
    key: "food-2",
    url: "/images/food-2.webp",
    alt: {
      en: "Food served at the hotel",
      ar: "أكل بيتقدم في الفندق",
    },
    kind: "food",
    rights: "unconfirmed",
  },
  {
    key: "details-1",
    url: "/images/details-1.webp",
    alt: {
      en: "Guest room details",
      ar: "تفاصيل غرف النزلاء",
    },
    kind: "details",
    rights: "unconfirmed",
  },
  {
    key: "facilities-1",
    url: "/images/facilities-1.webp",
    alt: {
      en: "Hotel facilities",
      ar: "مرافق الفندق",
    },
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "skyline",
    url: "/images/skyline.webp",
    alt: {
      en: "Cairo skyline",
      ar: "سماء القاهرة",
    },
    kind: "skyline",
    rights: "unconfirmed",
  },
  {
    key: "exterior-2",
    url: "/images/exterior-2.webp",
    alt: {
      en: "Building exterior in Downtown Cairo",
      ar: "واجهة العمارة في وسط البلد",
    },
    kind: "exterior",
    rights: "unconfirmed",
  },
];

export const logo = {
  url: logoCrest.url,
  alt: {
    en: "Italia Hotel Cairo gold crest logo",
    ar: "لوجو فندق إيطاليا القاهرة الذهبي",
  } satisfies LocalizedText,
  rights: "unconfirmed" as const,
};

export function photoByKey(key: string): GalleryImage | undefined {
  return gallery.find((image) => image.key === key);
}
