"use client";

import { useState } from "react";
import { LazyMotion, m, useReducedMotion } from "framer-motion";
import { guestPhotos } from "@/data/guest-photos";
import { cn } from "@/lib/utils";
import { SkeletonImage } from "../components/skeleton-image";
import { useReveal } from "../components/use-reveal";
import { useSiteCopy } from "../site-context-hooks";

const MOTION_EASE = [0.16, 1, 0.3, 1] as const;
const loadDomMax = () => import("framer-motion").then((mod) => mod.domMax);

const slotClasses = [
  "col-span-2 aspect-[4/5] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:row-span-3 sm:aspect-auto lg:col-start-3 lg:row-start-1 lg:row-span-3",
  "sm:col-start-1 sm:row-start-1 lg:col-start-1 lg:row-start-1 lg:row-span-2",
  "sm:col-start-3 sm:row-start-1 lg:col-start-2 lg:row-start-1",
  "sm:col-start-1 sm:row-start-2 lg:col-start-2 lg:row-start-2 lg:row-span-2",
  "sm:col-start-3 sm:row-start-2 lg:col-start-4 lg:row-start-1",
  "sm:col-start-1 sm:row-start-3 lg:col-start-4 lg:row-start-2 lg:row-span-2",
  "sm:col-start-3 sm:row-start-3 lg:col-start-5 lg:row-start-1 lg:row-span-2",
] as const;

interface GuestGalleryProps {
  className?: string;
}

function GuestGalleryContent({ className }: GuestGalleryProps) {
  const revealProps = useReveal();
  const prefersReducedMotion = useReducedMotion();
  const { t: tGallery } = useSiteCopy("gallery");
  const [order, setOrder] = useState(() => guestPhotos.map((photo) => photo.key));
  const photoByKey = new Map(guestPhotos.map((photo) => [photo.key, photo]));

  const swapWithCenter = (key: string) => {
    setOrder((current) => {
      const next = [...current];
      const clickedIndex = next.indexOf(key);
      if (clickedIndex < 1) return current;
      const center = next[0];
      const clicked = next[clickedIndex];
      if (!center || !clicked) return current;
      [next[0], next[clickedIndex]] = [clicked, center];
      return next;
    });
  };

  const revealDuration = prefersReducedMotion ? 0 : 0.9;
  const cardTransition = prefersReducedMotion
    ? ({ type: "tween", duration: 0 } as const)
    : ({ type: "spring", stiffness: 210, damping: 30, mass: 0.9 } as const);

  return (
    <div className={cn("w-full", className)}>
      <m.div
        {...revealProps}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.96 }}
        whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: revealDuration, ease: MOTION_EASE }}
        viewport={{ once: true, amount: 0.25 }}
        className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-3 sm:grid-rows-3 sm:gap-4 sm:h-[clamp(420px,60vh,560px)] lg:grid-cols-[1fr_1.1fr_1.6fr_1.1fr_1fr] lg:gap-4"
      >
        {order.map((key, index) => {
          const photo = photoByKey.get(key);
          const slotClass = slotClasses[index];
          if (!photo || !slotClass) return null;

          const alt = tGallery(`items.${photo.key}.alt`) || "Guest photo";
          const isCenter = index === 0;

          return (
            <m.div
              key={photo.key}
              layout="position"
              transition={cardTransition}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              className={cn(
                "relative aspect-square min-w-0 overflow-hidden rounded-[20px] shadow-soft sm:aspect-auto",
                isCenter && "rounded-[24px] shadow-lift ring-1 ring-brand-gold/50",
                !isCenter && "hover:shadow-lift",
                slotClass,
              )}
            >
              {isCenter ? (
                <div className="h-full w-full">
                  <SkeletonImage
                    url={photo.src}
                    usage="editorial"
                    alt={alt}
                    width={String(photo.width)}
                    height={String(photo.height)}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                  <span className="sr-only">{tGallery("guestGallery.centerNow")}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => swapWithCenter(photo.key)}
                  aria-label={tGallery("guestGallery.swapTo", { photo: alt })}
                  className="group h-full w-full rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <SkeletonImage
                    url={photo.src}
                    usage="galleryCard"
                    alt={alt}
                    width={String(photo.width)}
                    height={String(photo.height)}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
                  />
                </button>
              )}
            </m.div>
          );
        })}
      </m.div>
      <p className="sr-only">{tGallery("guestGallery.label")}</p>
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
