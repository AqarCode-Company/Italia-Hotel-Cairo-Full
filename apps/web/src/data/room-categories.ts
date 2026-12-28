/**
 * Room categories and physical units for Italia Hotel Cairo.
 *
 * Data sources and owner confirmations (Dec 2, 2026):
 *   - Category IDs match public.rate_plans (migration 1).
 *   - Room count (2 single, 2 double, 1 triple) is owner-confirmed.
 *   - Room names are PROPOSED — OWNER TO CONFIRM before publishing.
 *   - Photos are assigned by what they show (Dec 28, 2026): beds, rugs, wall art
 *     and mirror reflections. See docs/content-and-verification.md.
 *     OWNER TO CONFIRM: the single room photo, and which double is number 1.
 *   - Beds and extras of a unit are what its own photos show. Size and the
 *     category's features come from data/rooms.ts through publicValue.
 */

import { photoByKey, type GalleryImage } from "./gallery";
import type { RatePlanId } from "./rates";
import type { Fact } from "./types";

export type CategoryId = "single" | "double" | "triple";

export interface RoomCategory {
  id: CategoryId;
  ratePlanId: RatePlanId;
  /** IDs of the physical units in this category, in sort order. */
  roomIds: readonly string[];
  /**
   * The old room ID whose published spec facts (sizeM2, features) may be
   * displayed for this category — only where publicValue/publicFact allows.
   */
  specSourceRoomId: string;
}

export const roomCategories: readonly RoomCategory[] = [
  {
    id: "single",
    ratePlanId: "single",
    roomIds: ["single-1", "single-2"],
    specSourceRoomId: "superior-room",
  },
  {
    id: "double",
    ratePlanId: "double",
    roomIds: ["double-1", "double-2"],
    specSourceRoomId: "city-double-balcony",
  },
  {
    id: "triple",
    ratePlanId: "triple",
    roomIds: ["triple-1"],
    specSourceRoomId: "design-triple-city-view",
  },
] as const;

export type BedLayout = "wide" | "twoSeparate" | "wideAndTwoSingle";
export type RoomExtra = "balcony" | "desk";

export interface RoomUnit {
  readonly id: string;
  readonly categoryId: CategoryId;
  /** Photos of this exact room, cover first. Empty until the hotel sends some. */
  readonly photoKeys: readonly string[];
  readonly beds: Fact<BedLayout | null>;
  readonly extras: readonly RoomExtra[];
}

export const roomUnits: readonly RoomUnit[] = [
  {
    id: "single-1",
    categoryId: "single",
    photoKeys: [
      "room-single",
      "single-overview",
      "single-window",
      "single-fireplace",
      "single-desk",
      "single-evening",
      "single-bathroom",
    ],
    beds: { value: "wide", status: "verified" },
    extras: ["desk"],
  },
  {
    id: "single-2",
    categoryId: "single",
    photoKeys: [],
    beds: { value: null, status: "unconfirmed" },
    extras: [],
  },
  {
    id: "double-1",
    categoryId: "double",
    photoKeys: [
      "double-balcony",
      "double-balcony-overview",
      "double-balcony-wide",
      "double-balcony-outside",
      "double-balcony-desk",
      "bathroom",
      "double-balcony-shower",
      "double-balcony-evening",
    ],
    beds: { value: "wide", status: "verified" },
    extras: ["balcony", "desk"],
  },
  {
    id: "double-2",
    categoryId: "double",
    photoKeys: [
      "two-beds-close",
      "two-beds-desk",
      "two-beds-headboards",
      "double-two-beds",
      "two-beds-bathroom",
    ],
    beds: { value: "twoSeparate", status: "verified" },
    extras: ["desk"],
  },
  {
    id: "triple-1",
    categoryId: "triple",
    photoKeys: ["triple", "triple-three-beds", "triple-wide-bed", "triple-desk", "triple-evening"],
    beds: { value: "wideAndTwoSingle", status: "verified" },
    extras: ["desk"],
  },
];

export function getCategoryById(id: string): RoomCategory | undefined {
  return roomCategories.find((c) => c.id === id);
}

/**
 * A room without photos of its own borrows those of another room in its
 * category; `borrowed` lets the page say so. They start from the second photo,
 * so the two cards do not look like one room listed twice.
 */
export function getUnitPhotos(unit: RoomUnit): { photos: GalleryImage[]; borrowed: boolean } {
  const borrowed = unit.photoKeys.length === 0;
  const source = borrowed
    ? roomUnits.find((other) => other.categoryId === unit.categoryId && other.photoKeys.length > 0)
    : unit;
  const photos = (source?.photoKeys ?? []).flatMap((key) => photoByKey(key) ?? []);
  return { photos: borrowed ? [...photos.slice(1), ...photos.slice(0, 1)] : photos, borrowed };
}

/** All valid unit IDs, in sort order. */
export const ALL_UNIT_IDS: readonly string[] = roomUnits.map((u) => u.id);

/** All valid category IDs. */
export const ALL_CATEGORY_IDS: readonly CategoryId[] = ["single", "double", "triple"];

/**
 * Old room slugs that must redirect (301/308) to their new category page.
 * Lives in one place and is covered by tests.
 */
export const OLD_SLUG_TO_CATEGORY: Readonly<Record<string, CategoryId>> = {
  "economy-single": "single",
  "superior-room": "single",
  "city-double-balcony": "double",
  "design-triple-city-view": "triple",
} as const;
