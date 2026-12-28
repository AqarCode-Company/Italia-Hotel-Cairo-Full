import { useCallback, useEffect, useRef } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { photoThumbUrl, type GalleryImage } from "@/data/gallery";
import { getDirection } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";

/** The screen behind is dark in both themes, so the controls stay white in both. */
const arrow =
  "absolute top-1/2 z-10 -translate-y-1/2 bg-white text-black shadow-soft hover:bg-white/90";

/** Shorter finger movements are taps, not swipes. */
const SWIPE_DISTANCE = 48;

/**
 * Full-screen view of a set of photos: swipe, arrows, keyboard or thumbnails.
 * On phones the photo always spans the screen; on wider screens the frame takes
 * the photo's own shape, so neither leaves empty bars. Closed at `null`.
 */
export function PhotoLightbox({
  photos,
  index,
  onIndexChange,
}: {
  photos: readonly GalleryImage[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}) {
  const { t: tGallery, locale } = useSiteCopy("gallery");
  const { t: tA11y } = useSiteCopy("a11y");
  const rtl = getDirection(locale) === "rtl";
  const reduceMotion = useReducedMotion() ?? false;
  const touchStart = useRef<number | null>(null);
  const total = photos.length;
  const activeImage = index === null ? undefined : photos[index];

  const changeImage = useCallback(
    (step: number) => {
      if (index === null) return;
      onIndexChange((index + step + total) % total);
    },
    [index, onIndexChange, total],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") changeImage(rtl ? -1 : 1);
      if (event.key === "ArrowLeft") changeImage(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, changeImage, rtl]);

  const endSwipe = (x: number) => {
    const distance = touchStart.current === null ? 0 : x - touchStart.current;
    touchStart.current = null;
    if (total < 2 || Math.abs(distance) < SWIPE_DISTANCE) return;
    changeImage(distance < 0 === rtl ? -1 : 1);
  };

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open) onIndexChange(null);
      }}
    >
      <DialogContent
        closeLabel={tA11y("close")}
        className="left-0 top-0 isolate flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-clip border-0 bg-black p-0 text-white sm:rounded-none [&>button]:bg-white [&>button]:text-black"
      >
        {activeImage && index !== null && (
          <>
            <DialogTitle className="sr-only">
              {tGallery(`items.${activeImage.key}.alt`)}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {tGallery("photoOf", { number: index + 1, total })}
            </DialogDescription>
            {/* The photo's own colours fill the screen behind it. */}
            <img
              src={photoThumbUrl(activeImage.url)}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 size-full scale-110 object-cover blur-2xl"
            />
            <div className="absolute inset-0 -z-10 bg-black/75" aria-hidden="true" />

            <div className="flex h-20 shrink-0 items-center px-5">
              <bdi dir="ltr" aria-hidden="true" className="text-sm font-medium tabular-nums">
                {index + 1} / {total}
              </bdi>
            </div>

            <div
              className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center md:px-24"
              onClick={(event) => {
                if (event.target === event.currentTarget) onIndexChange(null);
              }}
              onTouchStart={(event) => {
                touchStart.current =
                  event.touches.length === 1 ? (event.touches[0]?.clientX ?? null) : null;
              }}
              onTouchEnd={(event) => endSwipe(event.changedTouches[0]?.clientX ?? 0)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.img
                  key={activeImage.key}
                  src={activeImage.url}
                  alt={tGallery(`items.${activeImage.key}.alt`)}
                  draggable={false}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="block max-h-full w-full object-cover md:w-auto md:max-w-full md:rounded-2xl md:shadow-lift"
                />
              </AnimatePresence>
              {total > 1 && (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className={cn(arrow, "start-3 md:start-6")}
                    aria-label={tGallery("previous")}
                    onClick={() => changeImage(-1)}
                  >
                    <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className={cn(arrow, "end-3 md:end-6")}
                    aria-label={tGallery("next")}
                    onClick={() => changeImage(1)}
                  >
                    <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                  </Button>
                </>
              )}
            </div>

            <div className="shrink-0 space-y-3 py-4">
              <p aria-live="polite" className="px-5 text-center text-sm">
                {tGallery(`items.${activeImage.key}.alt`)}
              </p>
              {total > 1 && (
                <div className="flex overflow-x-auto px-4 py-1 [scrollbar-width:none]">
                  <div className="mx-auto flex gap-2">
                    {photos.map((photo, position) => (
                      <Thumbnail
                        key={photo.key}
                        photo={photo}
                        label={tGallery("photoOf", { number: position + 1, total })}
                        active={position === index}
                        onSelect={() => onIndexChange(position)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Thumbnail({
  photo,
  label,
  active,
  onSelect,
}: {
  photo: GalleryImage;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-current={active || undefined}
      onClick={onSelect}
      className={cn(
        "size-14 shrink-0 cursor-pointer overflow-hidden rounded-lg transition-opacity focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white",
        active ? "ring-2 ring-white" : "opacity-60 hover:opacity-100",
      )}
    >
      <img
        src={photoThumbUrl(photo.url)}
        alt=""
        width="56"
        height="56"
        className="size-full object-cover"
      />
    </button>
  );
}
