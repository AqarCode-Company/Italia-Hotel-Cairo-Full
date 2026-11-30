import type { Fact, LocalizedText } from "./types";

export interface Room {
  id: string;
  name: LocalizedText;
  status: "verified" | "unconfirmed";
  beds: Fact<LocalizedText>;
  sizeM2: Fact<number | null>;
  sleeps: Fact<number | null>;
  photoKeys: string[];
  features: Array<Fact<LocalizedText>>;
  priceFrom: null;
}

export const rooms: Room[] = [
  {
    id: "economy-single",
    name: { en: "Economy Single Room", ar: "غرفة إيكونومي مفردة" },
    status: "unconfirmed",
    beds: { value: { en: "1 single bed", ar: "سرير مفرد" }, status: "unconfirmed" },
    sizeM2: { value: null, status: "unconfirmed" },
    sleeps: { value: 1, status: "unconfirmed" },
    photoKeys: ["room-beds-1", "room-1"],
    features: [],
    priceFrom: null,
  },
  {
    id: "superior-room",
    name: { en: "Superior Room", ar: "غرفة سوبيريور" },
    status: "verified",
    beds: { value: { en: "1 large single bed", ar: "سرير مفرد كبير" }, status: "verified" },
    sizeM2: { value: 16, status: "verified" },
    sleeps: { value: 1, status: "verified" },
    photoKeys: ["room-1", "room-beds-2", "details-1"],
    features: [
      { value: { en: "Air conditioning", ar: "تكييف" }, status: "verified" },
      { value: { en: "Satellite TV", ar: "تلفزيون ساتلايت" }, status: "verified" },
    ],
    priceFrom: null,
  },
  {
    id: "city-double-balcony",
    name: { en: "City Double Room with Balcony", ar: "غرفة دبل بإطلالة على المدينة مع بلكونة" },
    status: "unconfirmed",
    beds: {
      value: { en: "1 double + 1 queen", ar: "سرير دبل + سرير كوين" },
      status: "unconfirmed",
    },
    sizeM2: { value: 15, status: "unconfirmed" },
    sleeps: { value: 2, status: "unconfirmed" },
    photoKeys: ["room-triple", "room-beds-3"],
    features: [],
    priceFrom: null,
  },
  {
    id: "design-triple-city-view",
    name: { en: "Design Triple Room, City View", ar: "غرفة تريبل ديزاين بإطلالة على المدينة" },
    status: "verified",
    beds: {
      value: { en: "1 queen + 2 double beds", ar: "سرير كوين + سريران دبل" },
      status: "verified",
    },
    sizeM2: { value: 18, status: "verified" },
    sleeps: { value: 3, status: "unconfirmed" },
    photoKeys: ["room-triple", "room-beds-1", "room-beds-3"],
    features: [
      { value: { en: "City view", ar: "إطلالة على المدينة" }, status: "verified" },
      { value: { en: "Air conditioning", ar: "تكييف" }, status: "verified" },
      { value: { en: "Satellite TV", ar: "تلفزيون ساتلايت" }, status: "verified" },
      { value: { en: "Electric kettle", ar: "غلاية كهربائية" }, status: "verified" },
    ],
    priceFrom: null,
  },
];
