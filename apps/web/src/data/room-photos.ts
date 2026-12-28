import type { GalleryImage } from "./gallery";

type RoomPhoto = Pick<GalleryImage, "key" | "maxWidth"> & { file: string };

/**
 * More photos of each room, shown on its card and page. The home page gallery
 * keeps the shorter selection in gallery.ts. What ties each photo to its room
 * is recorded in docs/content-and-verification.md.
 */
function photosOf(
  kind: GalleryImage["kind"],
  folder: string,
  photos: readonly RoomPhoto[],
): GalleryImage[] {
  return photos.map(({ file, ...photo }) => ({
    ...photo,
    kind,
    url: `/images/rooms/${folder}/${file}.webp`,
    rights: "owner",
  }));
}

export const roomPhotos: readonly GalleryImage[] = [
  ...photosOf("single", "single", [
    { key: "single-overview", file: "overview", maxWidth: 1920 },
    { key: "single-evening", file: "evening", maxWidth: 1200 },
    { key: "single-window", file: "bed-and-tall-window", maxWidth: 1200 },
    { key: "single-fireplace", file: "fireplace-and-tv", maxWidth: 900 },
    { key: "single-desk", file: "desk-and-fridge", maxWidth: 900 },
    { key: "single-bathroom", file: "bathroom", maxWidth: 770 },
  ]),
  ...photosOf("double", "double-balcony", [
    { key: "double-balcony-overview", file: "overview", maxWidth: 1920 },
    { key: "double-balcony-wide", file: "room-and-bathroom", maxWidth: 1600 },
    { key: "double-balcony-outside", file: "balcony", maxWidth: 1200 },
    { key: "double-balcony-evening", file: "evening", maxWidth: 900 },
    { key: "double-balcony-shower", file: "shower-and-sink", maxWidth: 1200 },
  ]),
  ...photosOf("double", "double-two-beds", [
    { key: "two-beds-close", file: "beds", maxWidth: 1200 },
    { key: "two-beds-headboards", file: "headboards", maxWidth: 1010 },
    { key: "two-beds-desk", file: "desk-and-tv", maxWidth: 930 },
    { key: "two-beds-bathroom", file: "bathroom", maxWidth: 1200 },
  ]),
  ...photosOf("triple", "triple", [
    { key: "triple-wide-bed", file: "wide-bed", maxWidth: 1040 },
    { key: "triple-three-beds", file: "three-beds", maxWidth: 1920 },
    { key: "triple-desk", file: "desk-and-bed", maxWidth: 860 },
    { key: "triple-evening", file: "evening", maxWidth: 1200 },
  ]),
];
