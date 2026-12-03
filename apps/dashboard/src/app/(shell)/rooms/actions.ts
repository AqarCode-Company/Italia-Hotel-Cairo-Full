"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionProfile, isAdmin } from "@/lib/session";

/** Toggle is_bookable on a room. Blocked if the room status is 'unconfirmed'. */
export async function updateRoomBookableAction(
  roomId: string,
  isBookable: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };

  // Guard: strip anything that isn't a reasonable id character
  if (!/^[a-z0-9_-]{1,80}$/.test(roomId)) return { ok: false, error: "invalid" };

  const supabase = await createClient();

  // If enabling bookable, verify the room is confirmed first
  if (isBookable) {
    const { data: room } = await supabase
      .from("rooms")
      .select("status")
      .eq("id", roomId)
      .single();
    if (room?.status === "unconfirmed") return { ok: false, error: "unconfirmed" };
  }

  const { error } = await supabase
    .from("rooms")
    .update({ is_bookable: isBookable })
    .eq("id", roomId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/rooms");
  return { ok: true };
}

const VALID_AVAILABILITY = new Set(["available", "unavailable", "unknown"]);

/** Update informational availability on a room. */
export async function updateRoomAvailabilityAction(
  roomId: string,
  availability: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };
  if (!/^[a-z0-9_-]{1,80}$/.test(roomId)) return { ok: false, error: "invalid" };
  if (!VALID_AVAILABILITY.has(availability)) return { ok: false, error: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("rooms")
    .update({ availability })
    .eq("id", roomId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/rooms");
  return { ok: true };
}

/** Update related image URLs linked to a room. */
export async function updateRoomImagesAction(
  roomId: string,
  imageUrls: string[],
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session || !isAdmin(session.role)) return { ok: false, error: "auth" };
  if (!/^[a-z0-9_-]{1,80}$/.test(roomId)) return { ok: false, error: "invalid" };

  const sanitized = imageUrls
    .filter((u): u is string => typeof u === "string" && u.startsWith("https://") && u.length <= 1024)
    .slice(0, 20);

  const supabase = await createClient();
  const { error } = await supabase
    .from("rooms")
    .update({ image_urls: sanitized })
    .eq("id", roomId);

  if (error) return { ok: false, error: "db" };
  revalidatePath("/rooms");
  return { ok: true };
}
