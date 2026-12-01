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
    url: "/images/rooms/triple/multiple-beds.webp",
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-1",
    url: "/images/rooms/single/window-and-bed.webp",
    kind: "room",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-1",
    url: "/images/rooms/double/decorated-bed.webp",
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-2",
    url: "/images/rooms/double/balcony-room.webp",
    kind: "beds",
    rights: "unconfirmed",
  },
  {
    key: "room-beds-3",
    url: "/images/rooms/single/desk-and-bed.webp",
    kind: "beds",
    rights: "unconfirmed",
  },
  { key: "food-2", url: "/images/food/breakfast-table.webp", kind: "food", rights: "unconfirmed" },
  {
    key: "details-1",
    url: "/images/rooms/details/vanity-and-wardrobe.webp",
    kind: "details",
    rights: "unconfirmed",
  },
  {
    key: "facilities-1",
    url: "/images/common-areas/reception-corridor.webp",
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "bathroom-1",
    url: "/images/common-areas/bathrooms/shared-bathroom.webp",
    kind: "facilities",
    rights: "unconfirmed",
  },
  {
    key: "lounge-1",
    url: "/images/common-areas/lounge/seating-area.webp",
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
  url: "/images/logo-crest.webp",
  rights: "unconfirmed" as const,
};

export function photoByKey(key: string): GalleryImage | undefined {
  return gallery.find((image) => image.key === key);
}

const IMAGE_SIZES = {
  hero: "100vw",
  galleryCard: "(min-width: 640px) 320px, 240px",
  roomCard: "(min-width: 768px) 50vw, 100vw",
  editorial: "(min-width: 1024px) 50vw, 100vw",
  roomGallery: "(min-width: 1024px) 60vw, 100vw",
} as const;

export type ImageUsage = keyof typeof IMAGE_SIZES;

function stripExtension(url: string): string {
  return url.replace(/\.(webp|jpe?g|png)$/i, "");
}

export function photoThumbUrl(url: string): string {
  return `${stripExtension(url)}-thumb.webp`;
}

export function photoSrcSet(url: string): string {
  const stem = stripExtension(url);
  return `${stem}-640.webp 640w, ${stem}-1080.webp 1080w, ${stem}-1920.webp 1920w`;
}

export function responsiveImageProps(url: string, usage: ImageUsage) {
  return {
    src: url,
    srcSet: photoSrcSet(url),
    sizes: IMAGE_SIZES[usage],
  };
}
