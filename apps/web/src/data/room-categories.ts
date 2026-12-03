/**
 * Room categories and physical units for Italia Hotel Cairo.
 *
 * Data sources and owner confirmations (Dec 2, 2026):
 *   - Category IDs match public.rate_plans (migration 1).
 *   - Room count (2 single, 2 double, 1 triple) is owner-confirmed.
 *   - Room names are PROPOSED — OWNER TO CONFIRM before publishing.
 *   - Photo keys are TEMPORARY placeholders reusing existing gallery photos.
 *     ASSUMPTION TO CONFIRM: single → 'superior-room' photos,
 *     double → 'city-double-balcony' photos,
 *     triple → 'design-triple-city-view' photos.
 *     Replace each entry with dedicated per-room keys when photos are supplied.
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
  /**
   * TEMPORARY: photo keys from gallery.ts, borrowed from an existing room.
   * See file header for the assumption note.
   */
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
    // TEMPORARY — OWNER TO CONFIRM: reusing superior-room photos
    photoKeys: ["room-1", "room-beds-2", "details-1"],
    specSourceRoomId: "superior-room",
  },
  {
    id: "double",
    ratePlanId: "double",
    roomIds: ["double-1", "double-2"],
    // TEMPORARY — OWNER TO CONFIRM: reusing city-double-balcony photos
    photoKeys: ["room-triple", "room-beds-3"],
    specSourceRoomId: "city-double-balcony",
  },
  {
    id: "triple",
    ratePlanId: "triple",
    roomIds: ["triple-1"],
    // TEMPORARY — OWNER TO CONFIRM: reusing design-triple-city-view photos
    photoKeys: ["room-beds-3", "room-triple", "room-beds-1"],
    specSourceRoomId: "design-triple-city-view",
  },
] as const;

export interface RoomUnit {
  readonly id: string;
  readonly categoryId: CategoryId;
  /**
   * Optional per-room photo key overrides. When present and non-empty,
   * these replace the category's photoKeys. Leave undefined until the
   * owner supplies dedicated per-room photos.
   */
  readonly photoKeys?: readonly string[];
}

export const roomUnits: readonly RoomUnit[] = [
  { id: "single-1", categoryId: "single" },
  { id: "single-2", categoryId: "single" },
  { id: "double-1", categoryId: "double" },
  { id: "double-2", categoryId: "double" },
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
