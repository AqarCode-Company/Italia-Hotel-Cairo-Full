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
    photoKeys: ["room-single"],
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
    photoKeys: ["room-single"],
    features: [
      { id: "airConditioning", status: "verified" },
      { id: "satelliteTv", status: "verified" },
      { id: "privateBathroom", status: "verified" },
      { id: "electricKettle", status: "verified" },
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
    sleeps: { value: 2, status: "verified" },
    photoKeys: ["double-balcony", "double-balcony-desk"],
    features: [
      { id: "balconyRoom", status: "verified" },
      { id: "airConditioning", status: "verified" },
      { id: "satelliteTv", status: "verified" },
      { id: "privateBathroom", status: "verified" },
      { id: "electricKettle", status: "verified" },
    ],
    priceFrom: null,
  },
  {
    id: "design-triple-city-view",
    status: "verified",
    beds: { value: "beds", status: "verified" },
    bedTypes: ["queen", "double"],
    // Expedia says 18 m², Trip.com 16 m².
    sizeM2: { value: 18, status: "unconfirmed" },
    sleeps: { value: 3, status: "verified" },
    photoKeys: ["triple"],
    features: [
      { id: "cityView", status: "verified" },
      { id: "airConditioning", status: "verified" },
      { id: "satelliteTv", status: "verified" },
      { id: "privateBathroom", status: "verified" },
      { id: "electricKettle", status: "verified" },
    ],
    ratePlanId: "triple",
    priceFrom: null,
  },
];
