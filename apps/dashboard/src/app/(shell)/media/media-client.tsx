"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, FolderOpen, RefreshCw, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/components/locale-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Select } from "@/components/select";
import { formatTimestamp } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Dict } from "@/i18n";

export const MEDIA_FOLDERS = [
  "hero",
  "rooms",
  "common-areas",
  "food",
  "city",
  "team",
  "brand",
] as const;

export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

export interface MediaFileItem {
  name: string;
  path: string;
  publicUrl: string;
  size: number | null;
  updatedAt: string | null;
}

const BUCKET_NAME = "hotel-media";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sanitizeFileName(name: string): string {
  const dotIdx = name.lastIndexOf(".");
  const base = (dotIdx > 0 ? name.slice(0, dotIdx) : name)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "image";
  const ext = dotIdx > 0 ? name.slice(dotIdx).toLowerCase().replace(/[^a-z0-9.]/g, "") : "";
  return `${base}-${Date.now()}${ext}`;
}

interface Props {
  initialItems: MediaFileItem[];
  activeFolder: MediaFolder;
  bucketMissing: boolean;
  dict: Dict;
}

export function MediaClient({ initialItems, activeFolder, bucketMissing, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaFileItem | null>(null);

  const switchFolder = (folder: string) => {
    router.push(`/media?folder=${encodeURIComponent(folder)}`);
  };

  const handleUpload = async (files: FileList | null) => {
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
    let uploadedCount = 0;

    for (const file of validFiles) {
      const path = `${activeFolder}/${sanitizeFileName(file.name)}`;
      const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type,
      });
      if (error) {
        toast.error(`${file.name}: ${dict.media.uploadError}`);
      } else {
        uploadedCount++;
      }
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (uploadedCount > 0) {
      toast.success(dict.media.uploadSuccess);
      router.refresh();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const supabase = createClient();
    const { error } = await supabase.storage.from(BUCKET_NAME).remove([target.path]);
    if (error) {
      toast.error(dict.media.deleteError);
      return;
    }

    toast.success(dict.media.deleteSuccess);
    router.refresh();
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(dict.media.copiedUrl);
    } catch {
      toast.error(dict.media.deleteError);
    }
  };

  return (
    <>
      <ConfirmDialog
        open={deleteTarget !== null}
        message={dict.media.confirmDelete}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{dict.media.pageTitle}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{dict.media.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{dict.media.refresh}</span>
          </button>
        </div>

        {bucketMissing && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
            <p className="font-medium text-destructive">{dict.media.bucketMissing}</p>
            <p className="mt-1.5 text-sm text-muted-foreground">{dict.media.bucketMissingHint}</p>
          </div>
        )}

        {/* Split folders bar + Upload */}
        <section className="rounded-xl border border-border bg-card p-4 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Desktop folder pills */}
            <div className="hidden flex-wrap gap-2 md:flex" role="tablist" aria-label={dict.media.folderLabel}>
              {MEDIA_FOLDERS.map((folder) => {
                const active = folder === activeFolder;
                return (
                  <button
                    key={folder}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchFolder(folder)}
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-primary text-primary-foreground shadow-gold"
                        : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.media.folders[folder]}</span>
                  </button>
                );
              })}
            </div>

            {/* Mobile folder dropdown */}
            <div className="w-full md:hidden">
              <Select
                size="sm"
                value={activeFolder}
                onChange={switchFolder}
                ariaLabel={dict.media.folderLabel}
                options={MEDIA_FOLDERS.map((f) => ({
                  value: f,
                  label: dict.media.folders[f],
                }))}
              />
            </div>

            {/* Upload button */}
            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={(e) => handleUpload(e.target.files)}
                className="sr-only"
                id="media-upload-input"
              />
              <button
                type="button"
                disabled={uploading || bucketMissing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-gold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? dict.media.uploading : dict.media.uploadLabel}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">{dict.media.uploadHint}</p>
        </section>

        {/* Image grid */}
        {initialItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
            {dict.media.emptyFolder}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {initialItems.map((item) => (
              <article
                key={item.path}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-soft flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                  <img
                    src={item.publicUrl}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-3">
                  <div>
                    <p className="truncate text-sm font-medium text-foreground" dir="ltr">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatBytes(item.size)} · {item.updatedAt ? formatTimestamp(item.updatedAt, locale) : "—"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 border-t border-border pt-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.publicUrl)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{dict.media.copyUrl}</span>
                    </button>
                    <a
                      href={item.publicUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={dict.media.openFile}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      aria-label={dict.media.deleteFile}
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
