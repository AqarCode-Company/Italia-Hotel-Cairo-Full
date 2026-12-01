import type { ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";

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

export function RevealItem({
  index = 0,
  step = 0.07,
  className,
  children,
}: {
  index?: number;
  step?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const delay = Math.min(index * step, 0.36);
  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28, scale: 0.985 },
        whileInView: { opacity: 1, y: 0, scale: 1 },
        viewport: { once: true, amount: 0.14 },
        transition: {
          duration: 0.68,
          delay,
          ease: MOTION_EASE,
        },
      };
  return (
    <m.div {...motionProps} className={className}>
      {children}
    </m.div>
  );
}
