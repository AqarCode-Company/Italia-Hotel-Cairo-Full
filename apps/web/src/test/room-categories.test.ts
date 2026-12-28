import { describe, expect, it } from "vitest";
import {
  roomCategories,
  roomUnits,
  OLD_SLUG_TO_CATEGORY,
  ALL_UNIT_IDS,
  ALL_CATEGORY_IDS,
  getUnitPhotos,
} from "@/data/room-categories";
import { photoByKey } from "@/data/gallery";
import { rates } from "@/data/rates";
import { roomPhotos } from "@/data/room-photos";
import { publicValue } from "@/data/types";

describe("room category data consistency", () => {
  it("has 3 categories: single, double, triple", () => {
    expect(roomCategories.map((c) => c.id).sort()).toEqual(["double", "single", "triple"]);
  });

  it("has the owner-confirmed counts: 2 single, 2 double, 1 triple", () => {
    const single = roomCategories.find((c) => c.id === "single");
    const double = roomCategories.find((c) => c.id === "double");
    const triple = roomCategories.find((c) => c.id === "triple");
    expect(single?.roomIds).toHaveLength(2);
    expect(double?.roomIds).toHaveLength(2);
    expect(triple?.roomIds).toHaveLength(1);
  });

  it("has exactly 5 units in total", () => {
    expect(roomUnits).toHaveLength(5);
    expect(ALL_UNIT_IDS).toHaveLength(5);
  });

  it("each unit belongs to exactly one category", () => {
    for (const unit of roomUnits) {
      const matches = roomCategories.filter((c) =>
        (c.roomIds as readonly string[]).includes(unit.id),
      );
      expect(matches).toHaveLength(1);
    }
  });

  it("each category's rate plan exists in rates.ts", () => {
    for (const cat of roomCategories) {
      expect(rates.find((r) => r.id === cat.ratePlanId)).toBeDefined();
    }
  });

  it("ALL_CATEGORY_IDS contains single, double, triple", () => {
    expect([...ALL_CATEGORY_IDS].sort()).toEqual(["double", "single", "triple"]);
  });

  it("old slug map covers all 4 old room IDs and maps to valid categories", () => {
    const slugs = Object.keys(OLD_SLUG_TO_CATEGORY);
    expect(slugs).toContain("economy-single");
    expect(slugs).toContain("superior-room");
    expect(slugs).toContain("city-double-balcony");
    expect(slugs).toContain("design-triple-city-view");
    for (const cat of Object.values(OLD_SLUG_TO_CATEGORY)) {
      expect(ALL_CATEGORY_IDS as readonly string[]).toContain(cat);
    }
  });

  it("shows each room only photos of its own kind, and never one photo for two rooms", () => {
    for (const unit of roomUnits) {
      const { photos } = getUnitPhotos(unit);
      expect(photos.length, unit.id).toBeGreaterThan(1);
      for (const photo of photos) expect(photo.kind, photo.key).toBe(unit.categoryId);
    }
    const keys = roomUnits.flatMap((unit) => unit.photoKeys);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) expect(photoByKey(key), key).toBeDefined();
  });

  it("uses every room photo", () => {
    const keys = roomUnits.flatMap((unit) => unit.photoKeys);
    for (const photo of roomPhotos) expect(keys).toContain(photo.key);
  });

  it("says so when a room borrows the photos of another", () => {
    const borrowed = roomUnits.filter((unit) => getUnitPhotos(unit).borrowed);
    expect(borrowed.map((unit) => unit.id)).toEqual(["single-2"]);
    expect(borrowed.every((unit) => publicValue(unit.beds) == null)).toBe(true);
  });
});
