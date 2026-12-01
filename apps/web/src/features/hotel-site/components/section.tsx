import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";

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
    <motion.div {...motionProps} className={className}>
      {children}
    </motion.div>
  );
}

export function Section({
  id,
  children,
  className = "",
  exactClassName,
  containerClassName = "",
  muted = false,
  reveal = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  exactClassName?: string;
  containerClassName?: string;
  muted?: boolean;
  reveal?: boolean;
}) {
  const revealProps = useReveal();
  return (
    <motion.section
      id={id}
      {...(reveal ? revealProps : {})}
      className={
        exactClassName ??
        cn(
          "scroll-mt-24 py-14 md:py-20 lg:py-24",
          muted ? "bg-muted/50" : "bg-background",
          className,
        )
      }
    >
      <Container className={containerClassName}>{children}</Container>
    </motion.section>
  );
}
