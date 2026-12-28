import { useRef } from "react";
import { useMotionValueEvent, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (value) => {
    const bar = barRef.current;
    if (!bar) return;
    bar.style.transform = `scaleX(${Math.max(0, Math.min(1, value))})`;
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent motion-reduce:hidden"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-brand-gold will-change-transform rtl:origin-right"
      />
    </div>
  );
}
