import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { gallery } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context";
import { useReveal } from "../components/section";
import { SkeletonImage } from "../components/skeleton-image";

export function GallerySection() {
  const { t: tGallery } = useSiteCopy("gallery");
  const reveal = useReveal();
  const reduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const inViewRef = useRef(false);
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
      return tr.scrollWidth / 2;
    };
    const tick = () => {
      rafId = 0;
      if (!inViewRef.current || document.hidden) return;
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
    const startLoop = () => {
      if (!rafId && inViewRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const target = sectionRef.current;
    const observer =
      target && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inViewRef.current = Boolean(entry?.isIntersecting);
              if (inViewRef.current) startLoop();
              else stopLoop();
            },
            { rootMargin: "120px 0px" },
          )
        : null;
    if (target && observer) observer.observe(target);
    else {
      inViewRef.current = true;
      startLoop();
    }

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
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
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.drag) return;
    const now = performance.now();
    const dt = Math.max(now - st.lt, 1);
    if (!st.moved && Math.abs(event.clientX - st.sx) > 8) {
      st.moved = true;
      setDragging(true);
      try {
        trackRef.current?.setPointerCapture(event.pointerId);
      } catch {
        // ignore if pointer capture is unavailable
      }
    }
    if (!st.moved) return;
    st.vel = ((event.clientX - st.lx) / dt) * 16;
    st.lx = event.clientX;
    st.lt = now;
    st.off = st.so + (event.clientX - st.sx);
    if (trackRef.current) {
      const anchor = trackRef.current.children[gallery.length] as HTMLElement | undefined;
      const loopWidth = anchor ? anchor.offsetLeft : trackRef.current.scrollWidth / 2;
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

  const slides = [...gallery, ...gallery];

  return (
    <m.section
      ref={sectionRef}
      id="gallery"
      aria-label={tGallery("title")}
      {...reveal}
      className="scroll-mt-24 bg-background py-4 md:py-6"
    >
      <div dir="ltr" className="relative overflow-hidden py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 text-background sm:h-12"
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
                className="group relative h-80 w-60 shrink-0 overflow-hidden rounded-2xl border border-border/50 bg-muted text-start shadow-soft transition-shadow duration-300 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-[32rem] sm:w-80"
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
                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex translate-y-3 flex-col gap-2 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-eyebrow text-white backdrop-blur-md rtl:tracking-normal">
                      {tGallery(`categories.${image.kind}`)}
                    </span>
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 text-background sm:h-12"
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
        <DialogContent className="w-fit max-w-[min(92vw,56rem)] rounded-2xl border-border bg-card p-3 shadow-2xl sm:p-5">
          {activeImage && (
            <>
              <DialogTitle className="sr-only">
                {tGallery(`items.${activeImage.key}.alt`)}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {tGallery("imageNumber", { number: (activeIndex ?? 0) + 1 })}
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
                  className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full bg-background/85 shadow-soft backdrop-blur-md hover:bg-background"
                  aria-label={tGallery("previous")}
                  onClick={() => changeImage(-1)}
                >
                  <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-background/85 shadow-soft backdrop-blur-md hover:bg-background"
                  aria-label={tGallery("next")}
                  onClick={() => changeImage(1)}
                >
                  <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
              </div>
              <div className="flex items-center justify-between gap-4 px-1 pt-1 text-sm text-muted-foreground">
                <p>{tGallery(`items.${activeImage.key}.alt`)}</p>
                <span className="shrink-0 text-xs font-medium tabular-nums">
                  {(activeIndex ?? 0) + 1} / {gallery.length}
                </span>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </m.section>
  );
}
