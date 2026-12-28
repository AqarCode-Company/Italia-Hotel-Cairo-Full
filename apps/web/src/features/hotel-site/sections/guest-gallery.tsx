import { useLayoutEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { m, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { guestPhotos, type GuestPhoto } from "@/data/guest-photos";
import { cn } from "@/lib/utils";
import { SkeletonImage } from "../components/skeleton-image";
import { useMotionTiming } from "../components/use-reveal";
import { useSiteCopy } from "../site-context-hooks";
import { usePhotoRotation } from "../use-photo-rotation";

/** Index 0 is the large centre slot, then three on each side. Phones place the cards by `order`. */
const slotClasses = [
  "order-1 col-span-2 aspect-[4/5] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:row-span-3 sm:aspect-auto lg:col-start-3 lg:row-start-1 lg:row-span-3",
  "order-2 sm:col-start-1 sm:row-start-1 lg:col-start-1 lg:row-start-1 lg:row-span-2",
  "order-3 sm:col-start-1 sm:row-start-2 lg:col-start-2 lg:row-start-1",
  "order-4 sm:col-start-1 sm:row-start-3 lg:col-start-2 lg:row-start-2 lg:row-span-2",
  "order-5 sm:col-start-3 sm:row-start-1 lg:col-start-4 lg:row-start-1",
  "order-6 sm:col-start-3 sm:row-start-2 lg:col-start-4 lg:row-start-2 lg:row-span-2",
  "order-7 sm:col-start-3 sm:row-start-3 lg:col-start-5 lg:row-start-1 lg:row-span-2",
] as const;

/** The slots on each side of the centre; one side changes at a time. */
const SIDES = [
  [1, 2, 3],
  [4, 5, 6],
] as const;

const CHANGE_EVERY = 5000;

// One size for every slot: a new `sizes` value on a swap would fetch and
// decode another file in the middle of the move.
const PHOTO_USAGE = "editorial";

/** The photos of one side follow each other instead of blinking together. */
const FADE_DELAYS = ["delay-0", "delay-200", "delay-300"] as const;

interface CardPhotos {
  current: GuestPhoto;
  /** Stays underneath while the current one fades in over it. */
  previous?: GuestPhoto;
  delay?: (typeof FADE_DELAYS)[number] | undefined;
}

const firstPhotos: CardPhotos[] = guestPhotos
  .slice(0, slotClasses.length)
  .map((current) => ({ current }));

const SWAP = { duration: 600, easing: "cubic-bezier(0.45, 0, 0.15, 1)" } as const;

/**
 * Moves each card from where it was on screen to its new slot. Width and height
 * are animated instead of a scale, so `object-cover` re-crops the photo on every
 * frame and nobody's face is stretched on the way.
 */
function useCardSwap(order: readonly number[]) {
  const cards = useRef(new Map<number, HTMLButtonElement>());
  const before = useRef(new Map<number, DOMRect>());
  const running = useRef(new Map<number, Animation>());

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
  const gridRef = useRef<HTMLDivElement>(null);
  /** Which card sits in each slot. */
  const [order, setOrder] = useState(() => firstPhotos.map((_, card) => card));
  const [cardPhotos, setCardPhotos] = useState(firstPhotos);
  const [choice, setChoice] = useState<"play" | "pause">();
  const { cards, capture } = useCardSwap(order);
  // The server cannot know the preference, so the button's first render ignores it.
  const hydrated = useHydrated();
  const playing = choice ? choice === "play" : !(hydrated && prefersReducedMotion);

  usePhotoRotation({
    container: gridRef,
    playing,
    interval: CHANGE_EVERY,
    usage: PHOTO_USAGE,
    waiting: () =>
      guestPhotos.filter((photo) => !cardPhotos.some(({ current }) => current === photo)),
    onReady: (photos) => {
      const changing = SIDES[Math.random() < 0.5 ? 0 : 1]
        .map((slot) => order[slot])
        // Leave the photo someone is pointing at or has focused.
        .filter(
          (card) => card !== undefined && !cards.current.get(card)?.matches(":hover, :focus"),
        );
      setCardPhotos((shown) =>
        shown.map((card, index) => {
          const place = changing.indexOf(index);
          const next = photos[place];
          return next ? { current: next, previous: card.current, delay: FADE_DELAYS[place] } : card;
        }),
      );
    },
  });

  const showInCenter = (card: number) => {
    const center = order[0];
    if (center === undefined || card === center) return;
    if (!prefersReducedMotion) capture();
    setOrder(order.map((item) => (item === card ? center : item === center ? card : item)));
  };

  return (
    <div className={cn("w-full", className)}>
      <m.div
        ref={gridRef}
        role="group"
        aria-label={tGallery("guestGallery.label")}
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={timing(0.9)}
        viewport={{ once: true, amount: 0.25 }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:grid-rows-3 sm:gap-4 sm:h-[clamp(420px,60vh,560px)] lg:grid-cols-[1fr_1.1fr_1.6fr_1.1fr_1fr] lg:gap-4"
      >
        {/* The DOM order never changes: moving or remounting a card would reload
            its photo and drop keyboard focus. Only the slot classes change. */}
        {cardPhotos.map(({ current, previous, delay }, card) => {
          const slot = order.indexOf(card);
          const isCenter = slot === 0;
          const alt = tGallery(`items.${current.key}.alt`);

          return (
            <div
              key={card}
              className={cn("relative aspect-square min-w-0 sm:aspect-auto", slotClasses[slot])}
            >
              <button
                ref={(node) => {
                  if (node) cards.current.set(card, node);
                  else cards.current.delete(card);
                }}
                type="button"
                onClick={() => showInCenter(card)}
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
                {[previous, current].map(
                  (photo) =>
                    photo && (
                      <span
                        key={photo.key}
                        className={cn(
                          "absolute inset-0",
                          previous &&
                            photo === current && [
                              "animate-in fade-in-0 zoom-in-105 fill-mode-both duration-1000 ease-in-out motion-reduce:animate-none",
                              delay,
                            ],
                        )}
                      >
                        <SkeletonImage
                          url={photo.src}
                          usage={PHOTO_USAGE}
                          alt=""
                          width={String(photo.width)}
                          height={String(photo.height)}
                          loading={previous ? "eager" : "lazy"}
                          className={cn(
                            "size-full object-cover transition-[opacity,scale] duration-500",
                            !isCenter && "group-hover:scale-[1.02]",
                          )}
                        />
                      </span>
                    ),
                )}
              </button>
            </div>
          );
        })}
      </m.div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mx-auto mt-4 flex text-muted-foreground"
        onClick={() => setChoice(playing ? "pause" : "play")}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        {playing ? tGallery("guestGallery.pause") : tGallery("guestGallery.play")}
      </Button>
    </div>
  );
}
