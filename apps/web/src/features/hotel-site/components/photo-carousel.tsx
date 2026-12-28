import { useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GalleryImage, ImageUsage } from "@/data/gallery";
import { getDirection } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { SkeletonImage } from "./skeleton-image";

const arrow =
  "absolute top-1/2 z-10 -translate-y-1/2 bg-background/90 shadow-soft hover:bg-background md:opacity-0 md:transition-opacity md:group-hover/photos:opacity-100 md:focus-visible:opacity-100";

/**
 * Photos of one room: swipe on touch, arrows with a mouse or keyboard.
 * `wrap` turns each photo into a link or a button.
 */
export function PhotoCarousel({
  photos,
  usage,
  eager = false,
  wrap,
  className,
}: {
  photos: readonly GalleryImage[];
  usage: ImageUsage;
  eager?: boolean;
  wrap: (photo: ReactNode, index: number) => ReactNode;
  className?: string;
}) {
  const { t, locale } = useSiteCopy("gallery");
  const reduceMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const total = photos.length;

  const move = (step: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + step + total) % total;
    // Arabic scrolls towards negative values.
    const direction = getDirection(locale) === "rtl" ? -1 : 1;
    track.scrollTo({
      left: direction * next * track.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className={cn("group/photos relative overflow-hidden bg-muted", className)}>
      <div
        ref={trackRef}
        onScroll={({ currentTarget: track }) =>
          setIndex(Math.round(Math.abs(track.scrollLeft) / track.clientWidth))
        }
        className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      >
        {photos.map((photo, position) => (
          <div key={photo.key} className="relative size-full shrink-0 snap-center snap-always">
            {wrap(
              <SkeletonImage
                url={photo.url}
                usage={usage}
                alt={t(`items.${photo.key}.alt`)}
                width="960"
                height="720"
                loading={eager && position === 0 ? "eager" : "lazy"}
                className="size-full object-cover"
              />,
              position,
            )}
          </div>
        ))}
      </div>
      {total > 1 && (
        <>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className={cn(arrow, "start-3")}
            aria-label={t("previous")}
            onClick={() => move(-1)}
          >
            <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className={cn(arrow, "end-3")}
            aria-label={t("next")}
            onClick={() => move(1)}
          >
            <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
          </Button>
          <p
            aria-live="polite"
            className="pointer-events-none absolute bottom-3 end-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground"
          >
            <span className="sr-only">{t("photoOf", { number: index + 1, total })}</span>
            <bdi dir="ltr" aria-hidden="true" className="tabular-nums">
              {index + 1} / {total}
            </bdi>
          </p>
        </>
      )}
    </div>
  );
}
