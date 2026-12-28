import { useState } from "react";
import { Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GalleryImage } from "@/data/gallery";
import { photoSurface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { PhotoCarousel } from "./photo-carousel";
import { PhotoLightbox } from "./photo-lightbox";
import { SkeletonImage } from "./skeleton-image";

const photoButton =
  "group relative block size-full overflow-hidden bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/** A room's photos: swiped one by one on phones, side by side from 1024 px. Each opens full size. */
export function RoomGallery({ photos }: { photos: readonly GalleryImage[] }) {
  const { t } = useSiteCopy("gallery");
  const [active, setActive] = useState<number | null>(null);
  // Five photos fill the wide grid; a room with fewer shows three.
  const shown = photos.slice(0, photos.length >= 5 ? 5 : 3);

  return (
    <>
      <PhotoCarousel
        photos={photos}
        usage="roomGallery"
        eager
        className={cn(photoSurface, "aspect-[4/5] sm:aspect-[4/3] lg:hidden")}
        wrap={(photo, index) => (
          <button type="button" onClick={() => setActive(index)} className={photoButton}>
            {photo}
          </button>
        )}
      />
      <div
        className={cn(
          photoSurface,
          "hidden h-[34rem] grid-rows-2 gap-2 bg-background shadow-none lg:grid",
          shown.length === 5 ? "grid-cols-4" : "grid-cols-3",
        )}
      >
        {shown.map((photo, index) => (
          <div key={photo.key} className={cn(index === 0 && "col-span-2 row-span-2")}>
            <button type="button" onClick={() => setActive(index)} className={photoButton}>
              <SkeletonImage
                url={photo.url}
                usage={index === 0 ? "editorial" : "roomCard"}
                alt={t(`items.${photo.key}.alt`)}
                width="1280"
                height="960"
                loading={index === 0 ? "eager" : "lazy"}
                className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
              />
            </button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="absolute bottom-4 end-4"
          onClick={() => setActive(0)}
        >
          <Images aria-hidden="true" />
          {t("showAll", { count: photos.length })}
        </Button>
      </div>
      <PhotoLightbox photos={photos} index={active} onIndexChange={setActive} />
    </>
  );
}
