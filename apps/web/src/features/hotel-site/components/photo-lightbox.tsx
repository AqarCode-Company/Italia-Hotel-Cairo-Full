import { useCallback, useEffect } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { GalleryImage } from "@/data/gallery";
import { getDirection } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";

const arrow = "absolute top-1/2 -translate-y-1/2 bg-background/90 shadow-soft hover:bg-background";

/** Full-size view of a set of photos, with arrows and the keyboard. Closed at `null`. */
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
  const activeImage = index === null ? undefined : photos[index];

  const changeImage = useCallback(
    (step: number) => {
      if (index === null) return;
      onIndexChange((index + step + photos.length) % photos.length);
    },
    [index, onIndexChange, photos.length],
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

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open) onIndexChange(null);
      }}
    >
      <DialogContent
        closeLabel={tA11y("close")}
        className="w-fit max-w-[min(92vw,56rem)] rounded-2xl border-border bg-card p-3 shadow-lift sm:p-5"
      >
        {activeImage && (
          <>
            <DialogTitle className="sr-only">
              {tGallery(`items.${activeImage.key}.alt`)}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {tGallery("imageNumber", { number: (index ?? 0) + 1 })}
            </DialogDescription>
            <div className="relative flex min-h-[16rem] items-center justify-center overflow-hidden rounded-xl bg-muted/60">
              <AnimatePresence mode="wait">
                <m.img
                  key={activeImage.key}
                  src={activeImage.url}
                  alt={tGallery(`items.${activeImage.key}.alt`)}
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: reduceMotion ? 0.12 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="block max-h-[74dvh] w-auto max-w-full object-contain"
                />
              </AnimatePresence>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className={cn(arrow, "start-3")}
                aria-label={tGallery("previous")}
                onClick={() => changeImage(-1)}
              >
                <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className={cn(arrow, "end-3")}
                aria-label={tGallery("next")}
                onClick={() => changeImage(1)}
              >
                <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4 px-1 pt-1 text-sm text-muted-foreground">
              <p>{tGallery(`items.${activeImage.key}.alt`)}</p>
              <bdi dir="ltr" className="shrink-0 text-xs font-medium tabular-nums">
                {(index ?? 0) + 1} / {photos.length}
              </bdi>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
