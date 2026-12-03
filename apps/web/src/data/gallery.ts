export type GalleryKind =
  "exterior" | "room" | "beds" | "food" | "facilities" | "details" | "skyline" | "guest";

export interface GalleryImage {
  key: string;
  url: string;
  kind: GalleryKind;
  maxWidth: number;
  rights: "unconfirmed";
}

export const gallery: GalleryImage[] = [
  {
    key: "hero-exterior",
    url: "/images/hero/hotel-building.webp",
    kind: "exterior",
    maxWidth: 1082,
    rights: "unconfirmed",
  },
  {
    key: "room-triple",
    url: "/images/rooms/triple/multiple-beds.webp",
    kind: "room",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "room-1",
    url: "/images/rooms/single/window-and-bed.webp",
    kind: "room",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "room-beds-1",
    url: "/images/rooms/double/decorated-bed.webp",
    kind: "beds",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "room-beds-2",
    url: "/images/rooms/double/balcony-room.webp",
    kind: "beds",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "room-beds-3",
    url: "/images/rooms/single/desk-and-bed.webp",
    kind: "beds",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "food-2",
    url: "/images/food/breakfast-table.webp",
    kind: "food",
    maxWidth: 1284,
    rights: "unconfirmed",
  },
  {
    key: "details-1",
    url: "/images/rooms/details/vanity-and-wardrobe.webp",
    kind: "details",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "facilities-1",
    url: "/images/common-areas/reception-corridor.webp",
    kind: "facilities",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "bathroom-1",
    url: "/images/common-areas/bathrooms/shared-bathroom.webp",
    kind: "facilities",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "lounge-1",
    url: "/images/common-areas/lounge/seating-area.webp",
    kind: "facilities",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "skyline",
    url: "/images/city/cairo-skyline.webp",
    kind: "skyline",
    maxWidth: 1284,
    rights: "unconfirmed",
  },
  {
    key: "exterior-2",
    url: "/images/city/downtown-building.webp",
    kind: "exterior",
    maxWidth: 1920,
    rights: "unconfirmed",
  },
  {
    key: "guest-center",
    url: "/images/impressions/guest-center.webp",
    kind: "guest",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "guest-left-single",
    url: "/images/impressions/guest-left-single.webp",
    kind: "guest",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "guest-left-stack-top",
    url: "/images/impressions/guest-left-stack-top.webp",
    kind: "guest",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "guest-left-stack-bottom",
    url: "/images/impressions/guest-left-stack-bottom.webp",
    kind: "guest",
    maxWidth: 900,
    rights: "unconfirmed",
  },
  {
    key: "guest-right-stack-top",
    url: "/images/impressions/guest-right-stack-top.webp",
    kind: "guest",
    maxWidth: 1600,
    rights: "unconfirmed",
  },
  {
    key: "guest-right-stack-bottom",
    url: "/images/impressions/guest-right-stack-bottom.webp",
    kind: "guest",
    maxWidth: 1200,
    rights: "unconfirmed",
  },
  {
    key: "guest-right-single",
    url: "/images/impressions/guest-right-single.webp",
    kind: "guest",
    maxWidth: 900,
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
  const maxWidth = gallery.find((item) => item.url === url)?.maxWidth ?? 1920;
  const candidates = [`${stem}-640.webp 640w`];
  if (maxWidth >= 1080) {
    candidates.push(`${stem}-1080.webp 1080w`);
    if (maxWidth > 1082) candidates.push(`${stem}-1920.webp ${maxWidth}w`);
  } else if (maxWidth > 640) {
    candidates.push(`${stem}-1920.webp ${maxWidth}w`);
  }
  return candidates.join(", ");
}

export function responsiveImageProps(url: string, usage: ImageUsage) {
  return {
    src: url,
    srcSet: photoSrcSet(url),
    sizes: IMAGE_SIZES[usage],
  };
}
