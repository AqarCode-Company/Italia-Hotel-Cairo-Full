import { guestPhotos } from "./guest-photos";
import { roomPhotos } from "./room-photos";

/** What the photo shows. Room photos carry the category they belong to. */
export type GalleryKind =
  "single" | "double" | "triple" | "details" | "common" | "food" | "exterior" | "city";

export interface GalleryImage {
  key: string;
  url: string;
  kind: GalleryKind;
  maxWidth: number;
  rights: "unconfirmed";
}

/** Grouped by place: each room first, then shared areas, then the city. */
export const gallery: GalleryImage[] = [
  {
    key: "room-single",
    url: "/images/rooms/single/bed-and-window.webp",
    kind: "single",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  // The next two show one room: same rug and bedspread, and the mirror reflects the balcony.
  {
    key: "double-balcony",
    url: "/images/rooms/double-balcony/bed-and-balcony.webp",
    kind: "double",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "double-balcony-desk",
    url: "/images/rooms/double-balcony/desk-and-bathroom-door.webp",
    kind: "double",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "double-two-beds",
    url: "/images/rooms/double-two-beds/overview.webp",
    kind: "double",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "triple",
    url: "/images/rooms/triple/overview.webp",
    kind: "triple",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  // Its room is not identified, so it is not listed under any category.
  {
    key: "room-vanity",
    url: "/images/rooms/details/vanity-and-wardrobe.webp",
    kind: "details",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "bathroom",
    url: "/images/rooms/double-balcony/bathroom.webp",
    kind: "double",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "lounge",
    url: "/images/common-areas/lounge/seating-area.webp",
    kind: "common",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "corridor",
    url: "/images/common-areas/reception-corridor.webp",
    kind: "common",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "breakfast",
    url: "/images/food/breakfast-table.webp",
    kind: "food",
    maxWidth: 1284,
    rights: "unconfirmed",
  },
  {
    key: "building",
    url: "/images/hero/hotel-building.webp",
    kind: "exterior",
    maxWidth: 1082,
    rights: "unconfirmed",
  },
  // City photos, not hotel facilities.
  {
    key: "nile-cruise",
    url: "/images/city/nile-cruise-boat.webp",
    kind: "city",
    maxWidth: 1920,
    rights: "unconfirmed",
  },
  {
    key: "cairo-skyline",
    url: "/images/city/cairo-skyline.webp",
    kind: "city",
    maxWidth: 1284,
    rights: "unconfirmed",
  },
];

/** The balcony room without its ceiling, so its walls can rise past the hero panel. */
export const heroRoom = {
  src: "/images/hero/room-cutout.webp",
  srcSet: "/images/hero/room-cutout-640.webp 640w, /images/hero/room-cutout.webp 1070w",
  sizes: "(min-width: 768px) 50vw, 100vw",
  width: 1070,
  height: 1030,
  rights: "unconfirmed" as const,
};

/** Fills the hero and closing panels: the Cairo skyline photo without its frame, logo, or another hotel’s sign. */
export const heroBackdrop = {
  src: "/images/hero/city-backdrop.webp",
  srcSet: "/images/hero/city-backdrop-640.webp 640w, /images/hero/city-backdrop.webp 1192w",
  sizes: "100vw",
  width: 1192,
  height: 670,
  rights: "unconfirmed" as const,
};

export const logo = {
  url: "/images/logo-crest.webp",
  rights: "unconfirmed" as const,
};

export function photoByKey(key: string): GalleryImage | undefined {
  return (
    gallery.find((image) => image.key === key) ?? roomPhotos.find((image) => image.key === key)
  );
}

const IMAGE_SIZES = {
  hero: "100vw",
  galleryCard: "(min-width: 640px) 320px, 240px",
  roomCard: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  editorial: "(min-width: 1024px) 50vw, 100vw",
  roomGallery: "(min-width: 1024px) 60vw, 100vw",
} as const;

export type ImageUsage = keyof typeof IMAGE_SIZES;

/** Below these widths the copy would be the photo itself; optimize-images.mjs agrees. */
const MIN_WIDTH_FOR_640 = 640;
const MIN_WIDTH_FOR_1080 = 1100;

function stripExtension(url: string): string {
  return url.replace(/\.(webp|jpe?g|png)$/i, "");
}

export function photoThumbUrl(url: string): string {
  return `${stripExtension(url)}-thumb.webp`;
}

/** The photo itself is the largest size, so no file is stored twice. */
function photoSrcSet(url: string): string {
  const stem = stripExtension(url);
  const width =
    gallery.find((item) => item.url === url)?.maxWidth ??
    roomPhotos.find((item) => item.url === url)?.maxWidth ??
    guestPhotos.find((item) => item.src === url)?.width;
  if (!width) return "";
  return [
    ...(width > MIN_WIDTH_FOR_640 ? [`${stem}-640.webp 640w`] : []),
    ...(width > MIN_WIDTH_FOR_1080 ? [`${stem}-1080.webp 1080w`] : []),
    `${url} ${width}w`,
  ].join(", ");
}

export function responsiveImageProps(url: string, usage: ImageUsage) {
  return {
    src: url,
    srcSet: photoSrcSet(url) || undefined,
    sizes: IMAGE_SIZES[usage],
  };
}
