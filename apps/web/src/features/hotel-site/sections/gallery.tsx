import { useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { Expand } from "lucide-react";
import { gallery } from "@/data/gallery";
import { sectionSpacing } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { PhotoLightbox } from "../components/photo-lightbox";
import { useReveal } from "../components/use-reveal";
import { SkeletonImage } from "../components/skeleton-image";
import { useGalleryMarquee } from "./gallery/use-gallery-marquee";

export function GallerySection() {
  const { t: tGallery } = useSiteCopy("gallery");
  const reveal = useReveal();
  const reduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { sectionRef, trackRef, dragging, wasDragged, onPointerDown, onPointerMove, endDrag } =
    useGalleryMarquee(gallery.length, reduceMotion);

  const slides = [...gallery, ...gallery];

  return (
    <m.section
      ref={sectionRef}
      id="gallery"
      aria-label={tGallery("title")}
      {...reveal}
      className="relative scroll-mt-24 bg-background"
    >
      <div dir="ltr" className="relative overflow-hidden">
        <div
          ref={trackRef}
          dir="ltr"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            "flex w-max touch-pan-y select-none gap-3 will-change-transform sm:gap-4",
            sectionSpacing,
            dragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {slides.map((image, idx) => {
            const realIndex = idx % gallery.length;
            return (
              <button
                key={`${image.key}-${idx}`}
                type="button"
                onClick={() => {
                  if (!wasDragged()) setActiveIndex(realIndex);
                }}
                aria-label={tGallery("openImage", { number: realIndex + 1 })}
                className="group relative h-80 w-60 shrink-0 overflow-hidden rounded-2xl border border-border/50 bg-muted text-start shadow-soft transition-shadow duration-300 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:h-[32rem] sm:w-80"
              >
                <SkeletonImage
                  url={image.url}
                  usage="galleryCard"
                  alt={tGallery(`items.${image.key}.alt`)}
                  width="960"
                  height="720"
                  draggable={false}
                  className="pointer-events-none block size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                <span className="pointer-events-none absolute start-4 top-4 rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground">
                  {tGallery(`categories.${image.kind}`)}
                </span>
                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex translate-y-3 flex-col gap-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <div className="flex items-center justify-end gap-2">
                    <span className="inline-flex size-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md">
                      <Expand className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-medium leading-5 text-white/95 sm:text-sm">
                    {tGallery(`items.${image.key}.alt`)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <PhotoLightbox photos={gallery} index={activeIndex} onIndexChange={setActiveIndex} />
    </m.section>
  );
}
