import { useReducedMotion } from "framer-motion";

const MOTION_EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

export function useReveal(delay = 0, distance = 28) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return {};
  return {
    initial: { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.14 },
    transition: {
      duration: 0.72,
      delay,
      ease: MOTION_EASE,
    },
  };
}
