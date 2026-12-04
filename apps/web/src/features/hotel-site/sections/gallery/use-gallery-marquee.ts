import { useEffect, useRef, useState, type PointerEvent } from "react";

export function useGalleryMarquee(itemCount: number, reduceMotion: boolean) {
  const [dragging, setDragging] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const loopWidthRef = useRef(0);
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

  useEffect(() => {
    if (reduceMotion) return;
    let rafId = 0;
    const speed = 0.8;
    const measureLoopWidth = () => {
      const tr = trackRef.current;
      if (!tr) return 0;
      const anchor = tr.children[itemCount] as HTMLElement | undefined;
      loopWidthRef.current = anchor?.offsetLeft || tr.scrollWidth / 2;
      return loopWidthRef.current;
    };
    const tick = () => {
      rafId = 0;
      if (!inViewRef.current || document.hidden) return;
      const tr = trackRef.current;
      const st = stateRef.current;
      if (tr) {
        const loopWidth = loopWidthRef.current || measureLoopWidth();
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
    const track = trackRef.current;
    const resizeObserver =
      track && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureLoopWidth) : null;
    if (track && resizeObserver) resizeObserver.observe(track);
    else measureLoopWidth();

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
      resizeObserver?.disconnect();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [itemCount, reduceMotion]);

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
      const loopWidth = loopWidthRef.current;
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

  return {
    sectionRef,
    trackRef,
    dragging,
    wasDragged: () => stateRef.current.moved,
    onPointerDown,
    onPointerMove,
    endDrag,
  };
}
