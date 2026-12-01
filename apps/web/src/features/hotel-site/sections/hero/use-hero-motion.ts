import { useCallback, useEffect, useRef, useState } from "react";

export const EASE_OUT = [0.16, 1, 0.3, 1] as [number, number, number, number];
const WIPE_MS = 1250;
const SLIDE_MS = 5200;

function wipeMask(progress: number, rtl: boolean): string {
  const hidden = (progress * 135 - 35).toFixed(2);
  const edge = (progress * 135).toFixed(2);
  const middle = ((Number(hidden) + Number(edge)) / 2).toFixed(2);
  const direction = rtl ? "to right" : "to left";
  return `linear-gradient(${direction}, #000 ${hidden}%, rgba(0, 0, 0, 0.6) ${middle}%, transparent ${edge}%)`;
}

export function useHeroMotion(slideCount: number, reduceMotion: boolean, rtl: boolean) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [secondaryReady, setSecondaryReady] = useState(false);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const photoRefs = useRef<Array<HTMLImageElement | null>>([]);
  const slidesRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const currentRef = useRef(0);
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const burstRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const goRef = useRef<(index: number) => void>(() => {});

  const stopBurst = useCallback(() => {
    if (burstRef.current !== null) window.cancelAnimationFrame(burstRef.current);
    burstRef.current = null;
  }, []);

  const clearSchedule = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const startKenBurns = useCallback(
    (index: number) => {
      stopBurst();
      const photo = photoRefs.current[index];
      if (!photo || reduceMotion || document.hidden) return;
      const started = performance.now();
      const tick = (now: number) => {
        if (currentRef.current !== index || busyRef.current || document.hidden) {
          burstRef.current = null;
          return;
        }
        const seconds = Math.min((now - started) / 1000, 12);
        const pointer = pointerRef.current;
        photo.style.transform = `scale(${1.04 + seconds * 0.0035}) translate(${pointer.x * -0.6}%, ${pointer.y * -0.5}%)`;
        burstRef.current = window.requestAnimationFrame(tick);
      };
      burstRef.current = window.requestAnimationFrame(tick);
    },
    [reduceMotion, stopBurst],
  );

  const schedule = useCallback(() => {
    clearSchedule();
    if (reduceMotion || slideCount < 2) return;
    timerRef.current = window.setTimeout(() => {
      goRef.current((currentRef.current + 1) % slideCount);
    }, SLIDE_MS);
  }, [clearSchedule, reduceMotion, slideCount]);

  const goTo = useCallback(
    (next: number) => {
      setSecondaryReady(true);
      if (busyRef.current || next === currentRef.current) return;
      const current = currentRef.current;
      const incoming = slideRefs.current[next];
      const outgoing = slideRefs.current[current];
      const incomingPhoto = photoRefs.current[next];
      const outgoingPhoto = photoRefs.current[current];
      if (!incoming || !outgoing || !incomingPhoto || !outgoingPhoto) return;

      busyRef.current = true;
      clearSchedule();
      stopBurst();
      setActiveIndex(next);

      slideRefs.current.forEach((slide, index) => {
        if (!slide || index === current || index === next) return;
        slide.style.visibility = "hidden";
        slide.style.zIndex = "0";
      });
      incoming.style.visibility = "visible";
      incoming.style.zIndex = "3";
      outgoing.style.zIndex = "2";

      const finish = () => {
        incoming.style.maskImage = "none";
        incoming.style.webkitMaskImage = "none";
        outgoing.style.visibility = "hidden";
        outgoing.style.zIndex = "0";
        outgoing.style.maskImage = "none";
        outgoing.style.webkitMaskImage = "none";
        incoming.style.zIndex = "2";
        outgoingPhoto.style.transform = "";
        incomingPhoto.style.transform = "";
        currentRef.current = next;
        busyRef.current = false;
        startKenBurns(next);
        schedule();
      };

      if (reduceMotion) {
        incoming.style.maskImage = "none";
        incoming.style.webkitMaskImage = "none";
        finish();
        return;
      }

      incoming.style.maskImage = wipeMask(0, rtl);
      incoming.style.webkitMaskImage = wipeMask(0, rtl);
      const started = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / WIPE_MS);
        const eased =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        const mask = wipeMask(eased, rtl);
        incoming.style.maskImage = mask;
        incoming.style.webkitMaskImage = mask;
        incomingPhoto.style.transform = `scale(${1.12 - 0.08 * eased}) translateX(${(1 - eased) * 2}%)`;
        outgoingPhoto.style.transform = `scale(${1.04 + 0.05 * eased}) translateX(${-eased * 2}%)`;
        if (progress < 1) window.requestAnimationFrame(tick);
        else finish();
      };
      window.requestAnimationFrame(tick);
    },
    [clearSchedule, reduceMotion, rtl, schedule, startKenBurns, stopBurst],
  );

  useEffect(() => {
    goRef.current = goTo;
  }, [goTo]);

  useEffect(() => {
    setMounted(true);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setSecondaryReady(true), { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setSecondaryReady(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const intro = window.setTimeout(() => {
      startKenBurns(0);
      schedule();
    }, 250);
    const onVisibilityChange = () => {
      if (document.hidden) {
        clearSchedule();
        stopBurst();
      } else {
        startKenBurns(currentRef.current);
        schedule();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(intro);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearSchedule();
      stopBurst();
    };
  }, [clearSchedule, reduceMotion, schedule, startKenBurns, stopBurst]);

  useEffect(() => {
    if (reduceMotion) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const height = window.innerHeight;
      if (slidesRef.current) {
        slidesRef.current.style.transform = `translateY(${y * 0.42}px)`;
      }
      if (railRef.current) {
        railRef.current.style.transform = `translateY(${y * 0.2}px)`;
        railRef.current.style.opacity = Math.max(0, 1 - y / (height * 0.5)).toFixed(3);
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  return {
    activeIndex,
    mounted,
    secondaryReady,
    slideRefs,
    photoRefs,
    slidesRef,
    railRef,
    goTo,
  };
}
