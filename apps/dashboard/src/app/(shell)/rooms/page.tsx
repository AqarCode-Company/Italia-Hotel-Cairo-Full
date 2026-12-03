import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchRooms } from "@/lib/admin-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { RoomsClient, type StorageRoomImage } from "./rooms-client";

export const metadata = { title: "Rooms — Italia Hotel Dashboard" };

const BUCKET_NAME = "hotel-media";

export default async function RoomsPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const supabase = await createClient();
  const rooms = await fetchRooms(supabase);

  let storageImages: StorageRoomImage[] = [];
  try {
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list("rooms", {
      limit: 100,
      offset: 0,
      sortBy: { column: "updated_at", order: "desc" },
    });
    if (!error && data) {
      storageImages = data
        .filter((file) => file && file.id !== null && typeof file.name === "string" && !file.name.startsWith("."))
        .map((file) => {
          const path = `rooms/${file.name}`;
          const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
          return { name: file.name, url: urlData.publicUrl };
        });
    }
  } catch (err) {
    console.error("[rooms] unexpected storage list error:", err);
  }

  const dict = getDict(DEFAULT_LOCALE);

  return <RoomsClient rooms={rooms} storageImages={storageImages} dict={dict} />;
}
