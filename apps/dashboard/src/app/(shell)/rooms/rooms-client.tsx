"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Image as ImageIcon, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { Select } from "@/components/select";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  fetchRoomStorageImagesAction,
  updateRoomAvailabilityAction,
  updateRoomBookableAction,
  updateRoomImagesAction,
} from "./actions";
import type { RoomAdminRow } from "@/lib/admin-queries";
import type { Dict } from "@/i18n";

export interface StorageRoomImage {
  name: string;
  url: string;
}

interface Props {
  rooms: RoomAdminRow[];
  dict: Dict;
}

const BUCKET_NAME = "hotel-media";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function sanitizeFileName(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  const base =
    (dotIdx > 0 ? name.slice(0, dotIdx) : name)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "") || "room";
  const ext = dotIdx > 0 ? name.slice(dotIdx).toLowerCase().replace(/[^a-z0-9.]/g, "") : "";
  return `${base}-${Date.now()}${ext}`;
}

export function RoomsClient({ rooms, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const [storageImages, setStorageImages] = useState<StorageRoomImage[]>([]);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [loadingStorage, setLoadingStorage] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomAdminRow | null>(null);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const roomName = (r: RoomAdminRow) =>
    locale === "ar" ? (r.name_ar ?? r.name_en ?? r.id) : (r.name_en ?? r.id);

  const availabilityOptions = [
    { value: "available", label: dict.rooms.availabilityAvailable },
    { value: "unavailable", label: dict.rooms.availabilityUnavailable },
    { value: "unknown", label: dict.rooms.availabilityUnknown },
  ];

  const handleToggle = (roomId: string, current: boolean, status: string) => {
    if (!current && status === "unconfirmed") {
      toast.error(dict.rooms.bookableBlockedUnconfirmed);
      return;
    }
    setPendingId(roomId);
    startTransition(async () => {
      const res = await updateRoomBookableAction(roomId, !current);
      if (res.ok) {
        toast.success(dict.rooms.saved);
        router.refresh();
      } else {
        toast.error(
          res.error === "unconfirmed"
            ? dict.rooms.bookableBlockedUnconfirmed
            : dict.rooms.saveError,
        );
      }
      setPendingId(null);
    });
  };

  const handleAvailabilityChange = (roomId: string, availability: string) => {
    setPendingId(roomId);
    startTransition(async () => {
      const res = await updateRoomAvailabilityAction(roomId, availability);
      if (res.ok) {
        toast.success(dict.rooms.saved);
        router.refresh();
      } else {
        toast.error(dict.rooms.saveError);
      }
      setPendingId(null);
    });
  };

  const openImagesModal = (room: RoomAdminRow) => {
    setEditingRoom(room);
    setSelectedUrls(room.image_urls ?? []);
    if (!storageLoaded && !loadingStorage) {
      setLoadingStorage(true);
      void fetchRoomStorageImagesAction().then((res) => {
        if (res.ok) setStorageImages(res.images);
        setStorageLoaded(true);
        setLoadingStorage(false);
      });
    }
  };

  const toggleImageSelection = (url: string) => {
    setSelectedUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url],
    );
  };

  const handleUploadRoomImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (const file of Array.from(files)) {
      if (!ALLOWED_TYPES.has(file.type) || file.size > MAX_BYTES) {
        toast.error(`${file.name}: ${dict.media.invalidFile}`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    const supabase = createClient();
    const added: StorageRoomImage[] = [];

    for (const file of validFiles) {
      const fileName = sanitizeFileName(file.name);
      const path = `rooms/${fileName}`;
      const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });
      if (error) {
        toast.error(`${file.name}: ${dict.media.uploadError}`);
      } else {
        const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
        added.push({ name: fileName, url: data.publicUrl });
      }
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (added.length > 0) {
      setStorageImages((prev) => [...added, ...prev]);
      setSelectedUrls((prev) => [...prev, ...added.map((a) => a.url)]);
      toast.success(dict.media.uploadSuccess);
    }
  };

  const handleSaveImages = () => {
    if (!editingRoom) return;
    const targetRoomId = editingRoom.id;
    startTransition(async () => {
      const res = await updateRoomImagesAction(targetRoomId, selectedUrls);
      if (res.ok) {
        toast.success(dict.rooms.saved);
        setEditingRoom(null);
        router.refresh();
      } else {
        toast.error(dict.rooms.saveError);
      }
    });
  };

  return (
    <>
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">{dict.rooms.pageTitle}</h1>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-400">
          {dict.rooms.publicNotice}
        </div>

        {rooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">{dict.rooms.noRooms}</p>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start">{dict.rooms.colName}</th>
                    <th className="px-4 py-3 text-start">{dict.rooms.colStatus}</th>
                    <th className="px-4 py-3 text-start">{dict.rooms.colAvailability}</th>
                    <th className="px-4 py-3 text-start">{dict.rooms.colRatePlan}</th>
                    <th className="px-4 py-3 text-start">{dict.rooms.colImages}</th>
                    <th className="px-4 py-3 text-start">{dict.rooms.colBookable}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rooms.map((room) => (
                    <tr key={room.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">{roomName(room)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            room.status === "verified"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
                          )}
                        >
                          {room.status === "verified"
                            ? dict.rooms.statusVerified
                            : dict.rooms.statusUnconfirmed}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          size="sm"
                          value={room.availability}
                          disabled={isPending && pendingId === room.id}
                          onChange={(val) => handleAvailabilityChange(room.id, val)}
                          ariaLabel={dict.rooms.colAvailability}
                          className="w-36"
                          options={availabilityOptions}
                        />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {room.rate_plan_id ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {room.image_urls.length > 0 && (
                            <div className="flex -space-x-2 rtl:space-x-reverse">
                              {room.image_urls.slice(0, 3).map((url) => (
                                <img
                                  key={url}
                                  src={url}
                                  alt=""
                                  className="h-8 w-8 rounded-md border border-border object-cover"
                                />
                              ))}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => openImagesModal(room)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                          >
                            <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                            <span>
                              {dict.rooms.manageImages}
                              {room.image_urls.length > 0 ? ` (${room.image_urls.length})` : ""}
                            </span>
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isPending && pendingId === room.id}
                          onClick={() => handleToggle(room.id, room.is_bookable, room.status)}
                          aria-label={`${dict.rooms.colBookable}: ${room.is_bookable ? dict.rooms.bookableOn : dict.rooms.bookableOff}`}
                          className={cn(
                            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            "disabled:opacity-50",
                            room.is_bookable ? "bg-primary" : "bg-muted",
                          )}
                        >
                          <span
                            className={cn(
                              "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                              room.is_bookable ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0",
                            )}
                          />
                        </button>
                        {!room.is_bookable && room.status === "unconfirmed" && (
                          <span className="ms-2 text-xs text-muted-foreground">
                            {dict.rooms.unconfirmedNotice}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid gap-3 md:hidden">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-foreground">{roomName(room)}</p>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                        room.status === "verified"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
                      )}
                    >
                      {room.status === "verified"
                        ? dict.rooms.statusVerified
                        : dict.rooms.statusUnconfirmed}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">{dict.rooms.colAvailability}:</span>
                    <Select
                      size="sm"
                      value={room.availability}
                      disabled={isPending && pendingId === room.id}
                      onChange={(val) => handleAvailabilityChange(room.id, val)}
                      ariaLabel={dict.rooms.colAvailability}
                      className="w-36"
                      options={availabilityOptions}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">{dict.rooms.colBookable}:</span>
                    <button
                      type="button"
                      disabled={isPending && pendingId === room.id}
                      onClick={() => handleToggle(room.id, room.is_bookable, room.status)}
                      className={cn(
                        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                        room.is_bookable ? "bg-primary" : "bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                          room.is_bookable ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0",
                        )}
                      />
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => openImagesModal(room)}
                      className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      <span>
                        {dict.rooms.manageImages}
                        {room.image_urls.length > 0 ? ` (${room.image_urls.length})` : ""}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Room images modal */}
      {editingRoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${dict.rooms.imagesTitle}: ${roomName(editingRoom)}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div className="flex max-h-[85dvh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-card shadow-lift">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {dict.rooms.imagesTitle} — {roomName(editingRoom)}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{dict.rooms.imagesHint}</p>
              </div>
              <button
                type="button"
                aria-label={dict.rooms.close}
                onClick={() => setEditingRoom(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {dict.rooms.storageRoomImages} ({selectedUrls.length})
                </p>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    onChange={(e) => handleUploadRoomImages(e.target.files)}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{uploading ? dict.media.uploading : dict.rooms.uploadRoomImage}</span>
                  </button>
                </div>
              </div>

              {loadingStorage ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
                  <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
                  <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
                </div>
              ) : storageImages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  {dict.rooms.noStorageRoomImages}
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {storageImages.map((img) => {
                    const selected = selectedUrls.includes(img.url);
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => toggleImageSelection(img.url)}
                        className={cn(
                          "group relative overflow-hidden rounded-xl border text-start transition-all",
                          selected
                            ? "border-primary ring-2 ring-primary/40"
                            : "border-border hover:border-primary/50",
                        )}
                      >
                        <div className="aspect-[4/3] w-full bg-muted">
                          <img
                            src={img.url}
                            alt={img.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-1.5 p-2">
                          <span className="truncate text-xs text-foreground" dir="ltr">
                            {img.name}
                          </span>
                          {selected && (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="h-9 rounded-full border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
              >
                {dict.rooms.close}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveImages}
                className="h-9 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-gold disabled:opacity-50"
              >
                {dict.rooms.saveImages}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
