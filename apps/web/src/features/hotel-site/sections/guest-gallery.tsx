"use client";

import { useRef, useState } from "react";
import { m, LazyMotion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { photoByKey } from "@/data/gallery";
import { useReveal } from "../components/reveal";
import { useSiteCopy } from "../site-context-hooks";
import { SkeletonImage } from "../components/skeleton-image";

const MOTION_EASE = [0.16, 1, 0.3, 1] as const;

// Lazy load domMax for layout animations (swap interaction)
const loadDomMax = () =>
  import("framer-motion").then((mod) => mod.domMax);

const GUEST_PHOTO_KEYS = [
  "guest-center",
  "guest-left-single",
  "guest-left-stack-top",
  "guest-left-stack-bottom",
  "guest-right-stack-top",
  "guest-right-stack-bottom",
  "guest-right-single",
] as const;

interface GuestGalleryProps {
  className?: string;
}

function GuestGalleryContent({ className }: GuestGalleryProps) {
  const revealProps = useReveal();
  const prefersReducedMotion = useReducedMotion();
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tGallery } = useSiteCopy("gallery");
  const galleryRef = useRef<HTMLDivElement>(null);

  // Track current order and animate swaps
  const [order, setOrder] = useState<(typeof GUEST_PHOTO_KEYS)[number][]>(
    Array.from(GUEST_PHOTO_KEYS)
  );

  // Destructure order for safer access
  const [slot0, slot1, slot2, slot3, slot4, slot5, slot6] = order;

  const handleSwap = (slotIndex: number) => {
    if (slotIndex === 0) return; // Center photo, no-op
    setOrder((prev) => {
      const newOrder = [...prev];
      [newOrder[0], newOrder[slotIndex]] = [newOrder[slotIndex], newOrder[0]];
      return newOrder;
    });
  };

  const revealDuration = prefersReducedMotion ? 0 : 0.9;
  const springConfig = prefersReducedMotion
    ? ({ type: "tween", duration: 0.2 } as const)
    : ({ type: "spring", stiffness: 210, damping: 30, mass: 0.9 } as const);

  return (
    <div ref={galleryRef} className={cn("w-full", className)}>
      <m.div
        {...revealProps}
        initial={{ opacity: 0, y: 32, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: revealDuration,
          ease: MOTION_EASE,
        }}
        viewport={{ once: true, amount: 0.25 }}
        className="mb-8 md:mb-10"
      >
        {/* Desktop Grid: Masonry with tall center photo */}
        <div
          className="hidden sm:grid gap-4"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1.1fr 1.6fr 1.1fr 1fr",
            gridTemplateRows: "repeat(3, 1fr)",
            gap: "16px",
            height: "clamp(360px, 80vh, 520px)",
          }}
        >
          {/* Col 1: Left single (rows 1-2) */}
          {slot1 && (
            <m.button
              key={`slot-1-${slot1}`}
              type="button"
              layout
              onClick={() => handleSwap(1)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "1", gridRow: "1 / 3" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot1).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot1}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}

          {/* Col 2 Top: Left stack top (row 1) */}
          {slot2 && (
            <m.button
              key={`slot-2-${slot2}`}
              type="button"
              layout
              onClick={() => handleSwap(2)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "2", gridRow: "1" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot2).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot2}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}

          {/* Col 3: CENTER (rows 1-3) - TALLEST */}
          {slot0 && (
            <m.button
              key={`slot-0-${slot0}`}
              type="button"
              layout
              onClick={() => {}}
              aria-current="true"
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[24px] shadow-lift ring-1 ring-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "3", gridRow: "1 / 4" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot0).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot0}.alt`)}
                  width="100%"
                  height="100%"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </m.div>
              <span className="sr-only">{tReviews("gallery.centerNow")}</span>
            </m.button>
          )}

          {/* Col 2 Bottom: Left stack bottom (rows 2-3) */}
          {slot3 && (
            <m.button
              key={`slot-3-${slot3}`}
              type="button"
              layout
              onClick={() => handleSwap(3)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "2", gridRow: "2 / 4" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot3).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot3}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}

          {/* Col 4 Top: Right stack top (row 1) */}
          {slot4 && (
            <m.button
              key={`slot-4-${slot4}`}
              type="button"
              layout
              onClick={() => handleSwap(4)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "4", gridRow: "1" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot4).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot4}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}

          {/* Col 4 Bottom: Right stack bottom (rows 2-3) */}
          {slot5 && (
            <m.button
              key={`slot-5-${slot5}`}
              type="button"
              layout
              onClick={() => handleSwap(5)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "4", gridRow: "2 / 4" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot5).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot5}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}

          {/* Col 5: Right single (rows 1-2) */}
          {slot6 && (
            <m.button
              key={`slot-6-${slot6}`}
              type="button"
              layout
              onClick={() => handleSwap(6)}
              aria-label={tReviews("gallery.swapTo")}
              transition={springConfig}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              {...(!prefersReducedMotion && {
                whileHover: { scale: 1.02 },
              })}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-[20px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ gridColumn: "5", gridRow: "1 / 3" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot6).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot6}.alt`)}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </m.div>
            </m.button>
          )}
        </div>

        {/* Mobile Grid: Center photo full width + 6 photos in 2x3 grid */}
        <div className="sm:hidden grid gap-3">
          {/* Center photo: full width */}
          {slot0 && (
            <m.button
              key={`mobile-center-${slot0}`}
              type="button"
              layout
              onClick={() => {}}
              aria-current="true"
              transition={springConfig}
              className="relative overflow-hidden rounded-[20px] shadow-lift ring-1 ring-brand-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ aspectRatio: "3 / 4", minHeight: "320px" }}
            >
              <m.div layout className="relative w-full h-full overflow-hidden">
                <SkeletonImage
                  url={photoByKey(slot0).url}
                  usage="editorial"
                  alt={tGallery(`items.${slot0}.alt`)}
                  width="100%"
                  height="100%"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </m.div>
              <span className="sr-only">{tReviews("gallery.centerNow")}</span>
            </m.button>
          )}

          {/* Other 6 photos: 2x3 grid */}
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((slotIndex) => {
              const photoKey = order[slotIndex];
              return photoKey ? (
                <m.button
                  key={`mobile-${slotIndex}-${photoKey}`}
                  type="button"
                  layout
                  onClick={() => handleSwap(slotIndex)}
                  aria-label={tReviews("gallery.swapTo")}
                  transition={springConfig}
                  className="relative overflow-hidden rounded-[16px] shadow-soft hover:shadow-lift transition-shadow duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  style={{ aspectRatio: "1 / 1", minHeight: "140px" }}
                >
                  <m.div layout className="relative w-full h-full overflow-hidden">
                    <SkeletonImage
                      url={photoByKey(photoKey).url}
                      usage="galleryCard"
                      alt={tGallery(`items.${photoKey}.alt`)}
                      width="100%"
                      height="100%"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </m.div>
                </m.button>
              ) : null;
            })}
          </div>
        </div>
      </m.div>

      {/* Gallery label */}
      <p className="sr-only">{tReviews("gallery.label")}</p>
    </div>
  );
}

export function GuestGallery(props: GuestGalleryProps) {
  return (
    <LazyMotion features={loadDomMax} strict>
      <GuestGalleryContent {...props} />
    </LazyMotion>
  );
}
