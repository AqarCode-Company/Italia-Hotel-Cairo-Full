import type { Fact } from "./types";
import type { RatePlanId } from "./rates";

export interface Room {
  id: string;
  status: "verified" | "unconfirmed";
  beds: Fact<string>;
  bedTypes: ("single" | "double" | "queen")[];
  sizeM2: Fact<number | null>;
  sleeps: Fact<number | null>;
  photoKeys: string[];
  features: Array<{ id: string; status: "verified" | "unconfirmed" }>;
  ratePlanId?: RatePlanId;
  priceFrom: null;
}

export type PublishedRoom = Room & { status: "verified" };

export const rooms: Room[] = [
  {
    id: "economy-single",
    status: "unconfirmed",
    beds: { value: "beds", status: "unconfirmed" },
    bedTypes: ["single"],
    sizeM2: { value: null, status: "unconfirmed" },
    sleeps: { value: 1, status: "unconfirmed" },
    photoKeys: ["room-beds-1", "room-1"],
    features: [],
    priceFrom: null,
  },
  {
    id: "superior-room",
    status: "verified",
    beds: { value: "beds", status: "verified" },
    bedTypes: ["single"],
    sizeM2: { value: 16, status: "verified" },
    sleeps: { value: 1, status: "verified" },
    photoKeys: ["room-1", "room-beds-2", "details-1"],
    features: [
      { id: "airConditioning", status: "verified" },
      { id: "satelliteTv", status: "verified" },
    ],
    ratePlanId: "single",
    priceFrom: null,
  },
  {
    id: "city-double-balcony",
    status: "unconfirmed",
    beds: { value: "beds", status: "unconfirmed" },
    bedTypes: ["double", "queen"],
    sizeM2: { value: 15, status: "unconfirmed" },
    sleeps: { value: 2, status: "unconfirmed" },
    photoKeys: ["room-triple", "room-beds-3"],
    features: [],
    priceFrom: null,
  },
  {
    id: "design-triple-city-view",
    status: "verified",
    beds: { value: "beds", status: "verified" },
    bedTypes: ["queen", "double"],
    sizeM2: { value: 18, status: "verified" },
    sleeps: { value: 3, status: "unconfirmed" },
    photoKeys: ["room-beds-3", "room-triple", "room-beds-1"],
    features: [
      { id: "cityView", status: "verified" },
      { id: "airConditioning", status: "verified" },
      { id: "satelliteTv", status: "verified" },
      { id: "electricKettle", status: "verified" },
    ],
    ratePlanId: "triple",
    priceFrom: null,
  },
];
