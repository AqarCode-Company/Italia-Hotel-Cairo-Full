import logoCrest from "@/assets/italia-logo-crest.asset.json";
import room1 from "@/assets/italia-room-1.asset.json";
import roomBeds1 from "@/assets/italia-room-beds-1.asset.json";
import roomBeds2 from "@/assets/italia-room-beds-2.asset.json";
import roomBeds3 from "@/assets/italia-room-beds-3.asset.json";
import roomTriple from "@/assets/italia-room-triple.asset.json";
import type { LocalizedText } from "./types";

export interface GalleryImage {
  key: string;
  url: string;
  alt: LocalizedText;
  kind: "room" | "beds";
  rights: "unconfirmed";
}

export const gallery: GalleryImage[] = [
  { key: "room-triple", url: roomTriple.url, alt: { en: "Guest room with multiple beds", ar: "غرفة نزلاء بها عدة أسرّة" }, kind: "room", rights: "unconfirmed" },
  { key: "room-1", url: room1.url, alt: { en: "Guest room with beds and television", ar: "غرفة نزلاء بها أسرّة وتلفزيون" }, kind: "room", rights: "unconfirmed" },
  { key: "room-beds-1", url: roomBeds1.url, alt: { en: "Guest room bed detail", ar: "تفاصيل سرير في غرفة النزلاء" }, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-2", url: roomBeds2.url, alt: { en: "Guest room beds", ar: "أسرّة غرفة النزلاء" }, kind: "beds", rights: "unconfirmed" },
  { key: "room-beds-3", url: roomBeds3.url, alt: { en: "Guest room bed arrangement", ar: "ترتيب الأسرّة في غرفة النزلاء" }, kind: "beds", rights: "unconfirmed" },
];

export const logo = {
  url: logoCrest.url,
  alt: { en: "Italia Hotel Cairo crest", ar: "شعار فندق إيطاليا القاهرة" } satisfies LocalizedText,
  rights: "unconfirmed" as const,
};