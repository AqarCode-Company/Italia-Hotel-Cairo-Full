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
 *   - No size, bed type, feature, or any other attribute is claimed here;
 *     those appear only via publicValue/publicFact from data/rooms.ts.
 */

import type { RatePlanId } from "./rates";

export type CategoryId = "single" | "double" | "triple";

export interface RoomCategory {
  id: CategoryId;
  ratePlanId: RatePlanId;
  /** IDs of the physical units in this category, in sort order. */
  roomIds: readonly string[];
  /** Photo keys from gallery.ts that show rooms of this category. */
  photoKeys: readonly string[];
  /**
   * The old room ID whose published spec facts (sizeM2, features) may be
   * displayed for this category — only where publicValue/publicFact allows.
   */
  specSourceRoomId: string;
}

/**
 * OWNER TO CONFIRM: proposed room names. One place for easy correction.
 * Keys in both languages are defined in i18n/ar/rooms.json and i18n/en/rooms.json
 * under the "units" namespace (e.g. rooms:units.single-1).
 * This record maps unit IDs to their i18n key suffix.
 */
export const UNIT_I18N_KEYS: Readonly<Record<string, string>> = {
  "single-1": "units.single-1",
  "single-2": "units.single-2",
  "double-1": "units.double-1",
  "double-2": "units.double-2",
  "triple-1": "units.triple-1",
} as const;

/**
 * @deprecated Use UNIT_I18N_KEYS + tRooms() instead.
 * Kept only as a type-safe reference for the unit IDs.
 */
export const UNIT_NAMES: Readonly<Record<string, { readonly en: string }>> = {
  "single-1": { en: "Single Room 1" },
  "single-2": { en: "Single Room 2" },
  "double-1": { en: "Double Room 1" },
  "double-2": { en: "Double Room 2" },
  "triple-1": { en: "Triple Room" },
} as const;

export const roomCategories: readonly RoomCategory[] = [
  {
    id: "single",
    ratePlanId: "single",
    roomIds: ["single-1", "single-2"],
    photoKeys: ["room-single"],
    specSourceRoomId: "superior-room",
  },
  {
    id: "double",
    ratePlanId: "double",
    roomIds: ["double-1", "double-2"],
    photoKeys: ["double-balcony", "double-balcony-desk", "double-two-beds"],
    specSourceRoomId: "city-double-balcony",
  },
  {
    id: "triple",
    ratePlanId: "triple",
    roomIds: ["triple-1"],
    photoKeys: ["triple"],
    specSourceRoomId: "design-triple-city-view",
  },
] as const;

export interface RoomUnit {
  readonly id: string;
  readonly categoryId: CategoryId;
  /**
   * Photos of this exact room. They replace the category's photoKeys;
   * leave undefined when the photos cannot be tied to one unit.
   */
  readonly photoKeys?: readonly string[];
}

export const roomUnits: readonly RoomUnit[] = [
  { id: "single-1", categoryId: "single" },
  { id: "single-2", categoryId: "single" },
  {
    id: "double-1",
    categoryId: "double",
    photoKeys: ["double-balcony", "double-balcony-desk"],
  },
  { id: "double-2", categoryId: "double", photoKeys: ["double-two-beds"] },
  { id: "triple-1", categoryId: "triple" },
] as const;

export function getCategoryById(id: string): RoomCategory | undefined {
  return roomCategories.find((c) => c.id === id);
}

export function getUnitById(id: string): RoomUnit | undefined {
  return roomUnits.find((u) => u.id === id);
}

export function getUnitPhotoKeys(unit: RoomUnit): readonly string[] {
  if (unit.photoKeys && unit.photoKeys.length > 0) return unit.photoKeys;
  return getCategoryById(unit.categoryId)?.photoKeys ?? [];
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
