import { redirect } from "next/navigation";
import { getSessionProfile, isAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { MediaClient, MEDIA_FOLDERS, type MediaFileItem, type MediaFolder } from "./media-client";

export const metadata = { title: "Media — Italia Hotel Dashboard" };

const BUCKET_NAME = "hotel-media";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ folder?: string }>;
}) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  if (!isAdmin(session.role)) redirect("/overview");

  const params = await searchParams;
  const activeFolder: MediaFolder = MEDIA_FOLDERS.includes(params.folder as MediaFolder)
    ? (params.folder as MediaFolder)
    : "hero";

  const dict = getDict(DEFAULT_LOCALE);
  const supabase = await createClient();

  let items: MediaFileItem[] = [];
  let bucketMissing = false;

  try {
    const { data, error } = await supabase.storage.from(BUCKET_NAME).list(activeFolder, {
      limit: 100,
      offset: 0,
      sortBy: { column: "updated_at", order: "desc" },
    });

    if (error) {
      const msg = error.message?.toLowerCase() ?? "";
      bucketMissing = msg.includes("bucket") || msg.includes("not found");
      console.error("[media] storage list error:", error.message);
    } else {
      items = (data ?? [])
        .filter((file) => file && file.id !== null && typeof file.name === "string" && !file.name.startsWith("."))
        .map((file) => {
          const path = `${activeFolder}/${file.name}`;
          const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
          return {
            name: file.name,
            path,
            publicUrl: urlData.publicUrl,
            size: (file.metadata as { size?: number } | null)?.size ?? null,
            updatedAt: file.updated_at ?? file.created_at ?? null,
          };
        });
    }
  } catch (err) {
    console.error("[media] unexpected storage error:", err);
    bucketMissing = true;
  }

  return (
    <MediaClient
      initialItems={items}
      activeFolder={activeFolder}
      bucketMissing={bucketMissing}
      dict={dict}
    />
  );
}
