import { useEffect, useRef, type RefObject } from "react";
import { useInView } from "framer-motion";

import { responsiveImageProps, type ImageUsage } from "@/data/gallery";

function shuffled<T>(items: readonly T[]): T[] {
  return items
    .map((item) => ({ item, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

/** Resolves once the browser can paint the photo, so a fade never shows an empty card. */
async function preload(url: string, usage: ImageUsage) {
  const { src, srcSet, sizes } = responsiveImageProps(url, usage);
  const image = new Image();
  image.sizes = sizes;
  if (srcSet) image.srcset = srcSet;
  image.src = src;
  await image.decode();
}

/**
 * Every `interval`, loads the photos that are not on show and hands them over
 * in random order. Rests while the gallery is off screen or its tab is hidden.
 */
export function usePhotoRotation<T extends { src: string }>({
  container,
  playing,
  interval,
  usage,
  waiting,
  onReady,
}: {
  container: RefObject<Element | null>;
  playing: boolean;
  interval: number;
  usage: ImageUsage;
  waiting: () => T[];
  onReady: (photos: T[]) => void;
}) {
  const inView = useInView(container, { amount: 0.3 });
  const latest = useRef({ waiting, onReady });
  useEffect(() => {
    latest.current = { waiting, onReady };
  });

  useEffect(() => {
    if (!playing || !inView) return;
    let active = true;

    const change = async () => {
      if (document.hidden) return;
      const photos = latest.current.waiting();
      try {
        await Promise.all(photos.map((photo) => preload(photo.src, usage)));
      } catch {
        return; // A photo failed to load: keep the current ones and try again next time.
      }
      // A swap may have happened while the photos were loading, so ask again.
      if (active) latest.current.onReady(shuffled(latest.current.waiting()));
    };

    const timer = window.setInterval(() => void change(), interval);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [playing, inView, interval, usage]);
}
