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
