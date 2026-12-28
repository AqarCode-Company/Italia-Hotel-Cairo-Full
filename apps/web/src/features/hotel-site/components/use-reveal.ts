import { useReducedMotion } from "framer-motion";

export const MOTION_EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

/**
 * Transition timing that becomes instant under reduced motion. Keep `initial`
 * the same for everyone: the server cannot know the preference, so a different
 * starting style would leave server-rendered content invisible.
 */
export function useMotionTiming() {
  const reduceMotion = useReducedMotion() ?? false;
  return (duration: number, delay = 0) =>
    reduceMotion ? { duration: 0 } : { duration, delay, ease: MOTION_EASE };
}

export function useReveal(delay = 0, distance = 28) {
  const timing = useMotionTiming();
  return {
    initial: { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.14 },
    transition: timing(0.72, delay),
  };
}
