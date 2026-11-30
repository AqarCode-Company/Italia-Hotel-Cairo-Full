import logoCrest from "@/assets/italia-logo-crest.asset.json";
import room1 from "@/assets/italia-room-1.asset.json";
import roomBeds1 from "@/assets/italia-room-beds-1.asset.json";
import roomBeds2 from "@/assets/italia-room-beds-2.asset.json";
import roomBeds3 from "@/assets/italia-room-beds-3.asset.json";
import breakfast from "@/assets/breakfast.asset.json";
import food2 from "@/assets/food-2.asset.json";
import details1 from "@/assets/details-1.asset.json";
import facilities1 from "@/assets/facilities-1.asset.json";
import skyline from "@/assets/skyline.asset.json";
import roomTriple from "@/assets/italia-room-triple.asset.json";
import type { LocalizedText } from "./types";

export interface GalleryImage {
  key: string;
  url: string;
  alt: LocalizedText;
  kind: "room" | "beds" | "food" | "facilities" | "details" | "skyline";
  rights: "unconfirmed";
}

export const gallery: GalleryImage[] = [
  { key: "room-triple", url: roomTriple.url, alt: { en: "Placeholder view of a guest room with beds", ar: "صورة مؤقتة لغرفة نزلاء بها أسرّة" }, kind: "room", rights: "unconfirmed" },
  { key: "room-1", url: room1.url, alt: { en: "Placeholder view of a guest room interior", ar: "صورة مؤقتة لداخل غرفة نزلاء" }, kind: "room", rights: "unconfirmed" },
  { key: "room-beds-1", url: roomBeds1.url, alt: { en: "Placeholder detail of a guest-room bed", ar: "صورة مؤقتة لتفاصيل سرير في غرفة" }, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-2", url: roomBeds2.url, alt: { en: "Placeholder view of guest-room beds", ar: "صورة مؤقتة لأسرّة غرفة نزلاء" }, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-3", url: roomBeds3.url, alt: { en: "Placeholder guest-room bed arrangement", ar: "صورة مؤقتة لترتيب الأسرّة في غرفة" }, kind: "beds", rights: "unconfirmed" },
  { key: "breakfast", url: breakfast.url, alt: { en: "Placeholder photo of an Egyptian breakfast", ar: "صورة مؤقتة لفطار مصري" }, kind: "food", rights: "unconfirmed" },
  { key: "food-2", url: food2.url, alt: { en: "Placeholder photo of a meal", ar: "صورة مؤقتة لوجبة" }, kind: "food", rights: "unconfirmed" },
  { key: "details-1", url: details1.url, alt: { en: "Placeholder detail from a guest room", ar: "صورة مؤقتة لتفصيل من غرفة نزلاء" }, kind: "details", rights: "unconfirmed" },
  { key: "facilities-1", url: facilities1.url, alt: { en: "Placeholder view of a hotel facility", ar: "صورة مؤقتة لمرفق فندقي" }, kind: "facilities", rights: "unconfirmed" },
  { key: "skyline", url: skyline.url, alt: { en: "Placeholder view of the Cairo skyline", ar: "صورة مؤقتة لأفق القاهرة" }, kind: "skyline", rights: "unconfirmed" },
];

export const logo = {
  url: logoCrest.url,
  alt: { en: "Italia Hotel Cairo crest", ar: "شعار فندق إيطاليا القاهرة" } satisfies LocalizedText,
  rights: "unconfirmed" as const,
};