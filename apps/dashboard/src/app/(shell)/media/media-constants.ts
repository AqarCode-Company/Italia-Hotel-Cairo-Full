export const BUCKET_NAME = "hotel-media";

export const MEDIA_FOLDERS = [
  "hero",
  "rooms",
  "common-areas",
  "food",
  "city",
  "team",
  "brand",
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export interface MediaFileItem {
  name: string;
  path: string;
  publicUrl: string;
  size: number | null;
  updatedAt: string | null;
}
