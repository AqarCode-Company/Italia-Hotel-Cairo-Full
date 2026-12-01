import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { gallery } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context";
import { useReveal } from "../components/section";
import { SectionHeading } from "../components/section-heading";

export function GallerySection() {
  const { t: tGallery } = useSiteCopy("gallery");
  const reveal = useReveal();
  const reduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    off: 0,
    vel: 0,
    drag: false,
    moved: false,
    sx: 0,
    so: 0,
    lx: 0,
    lt: 0,
  });

  const activeImage = activeIndex === null ? null : gallery[activeIndex];
  const changeImage = useCallback(
    (amount: number) => {
      if (activeIndex === null || gallery.length === 0) return;
      setActiveIndex((activeIndex + amount + gallery.length) % gallery.length);
    },
    [activeIndex],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") changeImage(1);
      if (event.key === "ArrowLeft") changeImage(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, changeImage]);

  useEffect(() => {
    let rafId = 0;
    const speed = reduceMotion ? 0 : 0.8;
    const getLoopWidth = (tr: HTMLDivElement) => {
      const anchor = tr.children[gallery.length] as HTMLElement | undefined;
      if (anchor) return anchor.offsetLeft;
      return tr.scrollWidth / 4;
    };
    const tick = () => {
      const tr = trackRef.current;
      const st = stateRef.current;
      if (tr) {
        const loopWidth = getLoopWidth(tr);
        if (!st.drag && loopWidth > 0) {
          if (Math.abs(st.vel) > 0.1) {
            st.off += st.vel;
            st.vel *= 0.95;
          } else {
            st.vel = 0;
            st.off -= speed;
          }
          while (st.off <= -loopWidth) st.off += loopWidth;
          while (st.off > 0) st.off -= loopWidth;
          tr.style.transform = `translate3d(${st.off}px, 0, 0)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reduceMotion]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const tr = trackRef.current;
    if (!tr) return;
    const st = stateRef.current;
    st.drag = true;
    st.moved = false;
    st.vel = 0;
    st.sx = event.clientX;
    st.lx = event.clientX;
    st.so = st.off;
    st.lt = performance.now();
    setDragging(true);
    try {
      tr.setPointerCapture(event.pointerId);
    } catch {
      // ignore if pointer capture is unavailable
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.drag) return;
    const now = performance.now();
    const dt = Math.max(now - st.lt, 1);
    if (Math.abs(event.clientX - st.sx) > 6) st.moved = true;
    st.vel = ((event.clientX - st.lx) / dt) * 16;
    st.lx = event.clientX;
    st.lt = now;
    st.off = st.so + (event.clientX - st.sx);
    if (trackRef.current) {
      const anchor = trackRef.current.children[gallery.length] as HTMLElement | undefined;
      const loopWidth = anchor ? anchor.offsetLeft : trackRef.current.scrollWidth / 4;
      if (loopWidth > 0) {
        while (st.off <= -loopWidth) st.off += loopWidth;
        while (st.off > 0) st.off -= loopWidth;
      }
      trackRef.current.style.transform = `translate3d(${st.off}px, 0, 0)`;
    }
  };

  const endDrag = () => {
    stateRef.current.drag = false;
    setDragging(false);
  };

  const slides = [...gallery, ...gallery, ...gallery, ...gallery];

  return (
    <motion.section id="gallery" {...reveal} className="scroll-mt-24 bg-background py-14 md:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={2}
          title={tGallery("title")}
          subtitle={tGallery("subtitle")}
          eyebrow={tGallery("eyebrow")}
        />
      </div>

      <div dir="ltr" className="relative overflow-hidden py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 text-background sm:h-10"
        >
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            className="block size-full fill-current"
          >
            <path d="M0 0H1440V50C1440 50 1200 100 720 100C240 100 0 50 0 50V0Z" />
          </svg>
        </div>

        <div
          ref={trackRef}
          dir="ltr"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className={cn(
            "flex w-max touch-pan-y select-none gap-3 py-8 will-change-transform sm:gap-4 sm:py-12",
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
                  if (!stateRef.current.moved) setActiveIndex(realIndex);
                }}
                aria-label={tGallery("openImage", { number: realIndex + 1 })}
                className="group relative h-80 w-60 shrink-0 overflow-hidden rounded-2xl bg-muted text-start shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[30rem] sm:w-80"
              >
                <img
                  src={image.url}
                  alt={tGallery(`items.${image.key}.alt`)}
                  width="960"
                  height="720"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent p-4 pt-12 text-xs font-medium text-white">
                  {tGallery(`items.${image.key}.alt`)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-6 text-background sm:h-10"
        >
          <svg
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
            className="block size-full fill-current"
          >
            <path d="M0 100H1440V50C1440 50 1200 0 720 0C240 0 0 50 0 50V100Z" />
          </svg>
        </div>
      </div>

      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-5xl border-border bg-card p-3 sm:p-5">
          {activeImage && (
            <>
              <DialogTitle className="sr-only">
                {tGallery(`items.${activeImage.key}.alt`)}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {tGallery("imageNumber", { number: (activeIndex ?? 0) + 1 })}
              </DialogDescription>
              <div className="relative grid min-h-[18rem] place-items-center overflow-hidden rounded-md bg-muted sm:min-h-[32rem]">
                <img
                  src={activeImage.url}
                  alt={tGallery(`items.${activeImage.key}.alt`)}
                  className="max-h-[78dvh] w-full object-contain"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={tGallery("previous")}
                  onClick={() => changeImage(-1)}
                >
                  <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={tGallery("next")}
                  onClick={() => changeImage(1)}
                >
                  <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
              </div>
              <p className="px-1 text-sm text-muted-foreground">
                {tGallery(`items.${activeImage.key}.alt`)}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}
