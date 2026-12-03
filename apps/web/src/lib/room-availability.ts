/**
 * Loads and interprets room availability from the public Supabase RPC.
 *
 * Rules:
 * - Returns unknown state when the client is null, the RPC fails, or the
 *   response shape is unexpected. Never throws into the UI. Never logs guest data.
 * - Availability is INFORMATIONAL only: staff set it, the site shows it as a
 *   hint. It is not a booking guarantee. Reception confirms with the guest.
 *   OWNER TO REVIEW: the copy that communicates this to visitors.
 */

import { getSupabaseClient } from "./supabase";

export type AvailabilityState = "available" | "unavailable" | "unknown";

export interface RoomAvailabilityMap {
  byRoomId: Record<string, AvailabilityState>;
  /** True when the RPC was called and returned a valid response. */
  loaded: boolean;
}

const VALID_AVAILABILITY = new Set<string>(["available", "unavailable", "unknown"]);
const VALID_CATEGORIES = new Set<string>(["single", "double", "triple"]);

function isValidRow(
  row: unknown,
): row is { room_id: string; category: string; availability: string } {
  if (!row || typeof row !== "object") return false;
  const r = row as Record<string, unknown>;
  return (
    typeof r["room_id"] === "string" &&
    typeof r["category"] === "string" &&
    typeof r["availability"] === "string" &&
    VALID_CATEGORIES.has(r["category"]) &&
    VALID_AVAILABILITY.has(r["availability"])
  );
}

export async function loadRoomAvailability(): Promise<RoomAvailabilityMap> {
  const client = getSupabaseClient();
  if (!client) return { byRoomId: {}, loaded: false };
  try {
    const { data, error } = await client.rpc("get_public_room_availability");
    if (error || !Array.isArray(data)) return { byRoomId: {}, loaded: false };
    const byRoomId: Record<string, AvailabilityState> = {};
    for (const row of data) {
      if (isValidRow(row)) {
        byRoomId[row.room_id] = row.availability as AvailabilityState;
      }
    }
    return { byRoomId, loaded: true };
  } catch {
    return { byRoomId: {}, loaded: false };
  }
}

export function getUnitAvailability(unitId: string, map: RoomAvailabilityMap): AvailabilityState {
  if (!map.loaded) return "unknown";
  return (map.byRoomId[unitId] as AvailabilityState | undefined) ?? "unknown";
}

export interface CategoryAvailabilityResult {
  totalCount: number;
  /**
   * Number of available units, or null when at least one unit's state is
   * unknown (so only the count is shown, never an availability claim).
   */
  availableCount: number | null;
}

/**
 * Derives category-level availability from individual unit states.
 *
 * Rules:
 * - Room count is ALWAYS shown (from the unit list in room-categories.ts).
 * - "N available" is shown ONLY when every unit in the category has a known
 *   (non-unknown) state. If any unit is unknown, availableCount is null.
 * - If the map was not loaded (env missing, timeout, error), every unit is
 *   unknown, so availableCount is null and no availability claim is made.
 */
export function describeCategoryAvailability(
  unitIds: readonly string[],
  map: RoomAvailabilityMap,
): CategoryAvailabilityResult {
  const totalCount = unitIds.length;
  const states = unitIds.map((id) => getUnitAvailability(id, map));
  const anyUnknown = states.some((s) => s === "unknown");
  if (anyUnknown) return { totalCount, availableCount: null };
  const availableCount = states.filter((s) => s === "available").length;
  return { totalCount, availableCount };
}
