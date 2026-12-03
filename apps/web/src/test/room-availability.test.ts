import { describe, expect, it } from "vitest";
import {
  describeCategoryAvailability,
  getUnitAvailability,
  type RoomAvailabilityMap,
} from "@/lib/room-availability";

const emptyMap: RoomAvailabilityMap = { byRoomId: {}, loaded: false };

const allAvailableMap: RoomAvailabilityMap = {
  byRoomId: { "single-1": "available", "single-2": "available" },
  loaded: true,
};

const mixedMap: RoomAvailabilityMap = {
  byRoomId: { "single-1": "available", "single-2": "unknown" },
  loaded: true,
};

const allUnavailableMap: RoomAvailabilityMap = {
  byRoomId: { "single-1": "unavailable", "single-2": "unavailable" },
  loaded: true,
};

describe("getUnitAvailability", () => {
  it("returns unknown when map is not loaded", () => {
    expect(getUnitAvailability("single-1", emptyMap)).toBe("unknown");
  });

  it("returns the correct state when loaded", () => {
    expect(getUnitAvailability("single-1", allAvailableMap)).toBe("available");
    expect(getUnitAvailability("single-1", allUnavailableMap)).toBe("unavailable");
  });

  it("returns unknown for an unknown unit id even when map is loaded", () => {
    expect(getUnitAvailability("nonexistent", allAvailableMap)).toBe("unknown");
  });
});

describe("describeCategoryAvailability", () => {
  it("returns count only when map not loaded (all unknown)", () => {
    const result = describeCategoryAvailability(["single-1", "single-2"], emptyMap);
    expect(result.totalCount).toBe(2);
    expect(result.availableCount).toBeNull();
  });

  it("returns count only when at least one unit is unknown", () => {
    const result = describeCategoryAvailability(["single-1", "single-2"], mixedMap);
    expect(result.totalCount).toBe(2);
    expect(result.availableCount).toBeNull();
  });

  it("returns available count when all units have known state", () => {
    const result = describeCategoryAvailability(["single-1", "single-2"], allAvailableMap);
    expect(result.totalCount).toBe(2);
    expect(result.availableCount).toBe(2);
  });

  it("returns 0 available when all units are unavailable", () => {
    const result = describeCategoryAvailability(["single-1", "single-2"], allUnavailableMap);
    expect(result.totalCount).toBe(2);
    expect(result.availableCount).toBe(0);
  });

  it("handles an empty unit list", () => {
    const result = describeCategoryAvailability([], allAvailableMap);
    expect(result.totalCount).toBe(0);
    expect(result.availableCount).toBe(0);
  });
});
