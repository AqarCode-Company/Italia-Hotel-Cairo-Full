import logoCrest from "@/assets/italia-logo-crest.asset.json";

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
    url: "/images/hero/hotel-building.webp",
    kind: "exterior",
    rights: "unconfirmed",
  },
  {
    key: "room-triple",
    url: "/images/rooms/triple/multiple-beds.jpeg",
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-1",
    url: "/images/rooms/single/window-and-bed.jpeg",
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-1",
    url: "/images/rooms/double/decorated-bed.jpeg",
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-2",
    url: "/images/rooms/double/balcony-room.jpeg",
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-3",
    url: "/images/rooms/single/desk-and-bed.jpeg",
    kind: "beds",
    rights: "unconfirmed",
  },
  { key: "food-2", url: "/images/food/breakfast-table.webp", kind: "food", rights: "unconfirmed" },
  {
    key: "details-1",
    url: "/images/rooms/details/vanity-and-wardrobe.jpeg",
    kind: "details",
    rights: "unconfirmed",
  },
  {
    key: "facilities-1",
    url: "/images/common-areas/reception-corridor.jpeg",
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "bathroom-1",
    url: "/images/common-areas/bathrooms/shared-bathroom.jpeg",
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "lounge-1",
    url: "/images/common-areas/lounge/seating-area.jpeg",
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "skyline",
    url: "/images/city/cairo-skyline.webp",
    kind: "skyline",
    rights: "unconfirmed",
  },
  {
    key: "exterior-2",
    url: "/images/city/downtown-building.webp",
    kind: "exterior",
    rights: "unconfirmed",
  },
];

export const logo = {
  url: logoCrest.url,
  rights: "unconfirmed" as const,
};

export function photoByKey(key: string): GalleryImage | undefined {
  return gallery.find((image) => image.key === key);
}
