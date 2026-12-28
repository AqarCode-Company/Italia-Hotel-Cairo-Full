import { useLayoutEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { guestPhotos } from "@/data/guest-photos";
import { cn } from "@/lib/utils";
import { SkeletonImage } from "../components/skeleton-image";
import { useMotionTiming } from "../components/use-reveal";
import { useSiteCopy } from "../site-context-hooks";

/** Index 0 is the large centre slot. Phones place the cards by `order`. */
const slotClasses = [
  "order-1 col-span-2 aspect-[4/5] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:row-span-3 sm:aspect-auto lg:col-start-3 lg:row-start-1 lg:row-span-3",
  "order-2 sm:col-start-1 sm:row-start-1 lg:col-start-1 lg:row-start-1 lg:row-span-2",
  "order-3 sm:col-start-3 sm:row-start-1 lg:col-start-2 lg:row-start-1",
  "order-4 sm:col-start-1 sm:row-start-2 lg:col-start-2 lg:row-start-2 lg:row-span-2",
  "order-5 sm:col-start-3 sm:row-start-2 lg:col-start-4 lg:row-start-1",
  "order-6 sm:col-start-1 sm:row-start-3 lg:col-start-4 lg:row-start-2 lg:row-span-2",
  "order-7 sm:col-start-3 sm:row-start-3 lg:col-start-5 lg:row-start-1 lg:row-span-2",
] as const;

const SWAP = { duration: 600, easing: "cubic-bezier(0.45, 0, 0.15, 1)" } as const;

/**
 * Moves each card from where it was on screen to its new slot. Width and height
 * are animated instead of a scale, so `object-cover` re-crops the photo on every
 * frame and nobody's face is stretched on the way.
 */
function useCardSwap(order: readonly string[]) {
  const cards = useRef(new Map<string, HTMLButtonElement>());
  const before = useRef(new Map<string, DOMRect>());
  const running = useRef(new Map<string, Animation>());

  /** Call before the state change; a card caught mid-move continues from there. */
  const capture = () => {
    before.current = new Map(
      [...cards.current].map(([key, card]) => [key, card.getBoundingClientRect()]),
    );
  };

  useLayoutEffect(() => {
    const previous = before.current;
    before.current = new Map();
    for (const [key, from] of previous) {
      const card = cards.current.get(key);
      if (!card) continue;
      running.current.get(key)?.cancel();
      const to = card.getBoundingClientRect();
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (Math.abs(x) + Math.abs(y) + Math.abs(from.width - to.width) < 1) continue;
      // The chosen photo passes over the one it replaces.
      const zIndex = key === order[0] ? 2 : 1;
      const animation = card.animate(
        [
          {
            transform: `translate(${x}px, ${y}px)`,
            width: `${from.width}px`,
            height: `${from.height}px`,
            zIndex,
          },
          {
            transform: "none",
            width: `${to.width}px`,
            height: `${to.height}px`,
            zIndex,
          },
        ],
        SWAP,
      );
      running.current.set(key, animation);
    }
  }, [order]);

  return { cards, capture };
}

export function GuestGallery({ className }: { className?: string }) {
  const timing = useMotionTiming();
  const prefersReducedMotion = useReducedMotion();
  const { t: tGallery } = useSiteCopy("gallery");
  const [order, setOrder] = useState(() => guestPhotos.map((photo) => photo.key));
  const { cards, capture } = useCardSwap(order);

  const showInCenter = (key: string) => {
    const center = order[0];
    if (!center || key === center) return;
    if (!prefersReducedMotion) capture();
    setOrder(order.map((item) => (item === key ? center : item === center ? key : item)));
  };

  return (
    <div className={cn("w-full", className)}>
      <m.div
        role="group"
        aria-label={tGallery("guestGallery.label")}
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={timing(0.9)}
        viewport={{ once: true, amount: 0.25 }}
        className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-3 sm:grid-rows-3 sm:gap-4 sm:h-[clamp(420px,60vh,560px)] lg:grid-cols-[1fr_1.1fr_1.6fr_1.1fr_1fr] lg:gap-4"
      >
        {/* The DOM order never changes: moving or remounting a card would reload
            its photo and drop keyboard focus. Only the slot classes change. */}
        {guestPhotos.map((photo) => {
          const slot = order.indexOf(photo.key);
          const isCenter = slot === 0;
          const alt = tGallery(`items.${photo.key}.alt`);

          return (
            <div
              key={photo.key}
              className={cn("relative aspect-square min-w-0 sm:aspect-auto", slotClasses[slot])}
            >
              <button
                ref={(node) => {
                  if (node) cards.current.set(photo.key, node);
                  else cards.current.delete(photo.key);
                }}
                type="button"
                onClick={() => showInCenter(photo.key)}
                aria-current={isCenter}
                aria-label={
                  isCenter
                    ? `${alt}. ${tGallery("guestGallery.centerNow")}`
                    : tGallery("guestGallery.swapTo", { photo: alt })
                }
                className={cn(
                  // Physical `left`: the swap offsets are physical in RTL too.
                  "group absolute left-0 top-0 size-full overflow-hidden rounded-2xl ring-1 transition-shadow duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isCenter
                    ? "cursor-default shadow-lift ring-brand-gold/50"
                    : "shadow-soft ring-transparent hover:shadow-lift",
                )}
              >
                <SkeletonImage
                  url={photo.src}
                  // One size for every slot: a new `sizes` value on a swap would
                  // fetch and decode another file in the middle of the move.
                  usage="editorial"
                  alt=""
                  width={String(photo.width)}
                  height={String(photo.height)}
                  className={cn(
                    "size-full object-cover transition-[opacity,scale] duration-500",
                    !isCenter && "group-hover:scale-[1.02]",
                  )}
                />
              </button>
            </div>
          );
        })}
      </m.div>
    </div>
  );
}
