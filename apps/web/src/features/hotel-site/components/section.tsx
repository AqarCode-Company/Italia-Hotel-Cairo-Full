import type { ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";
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
    <m.div {...motionProps} className={className}>
      {children}
    </m.div>
  );
}

const SECTION_SIZE = {
  default: "py-14 md:py-20 lg:py-24",
  compact: "py-8 md:py-12",
  flush: "py-4 md:py-6",
} as const;

const STANDALONE_SIZE = {
  default: "pt-28 pb-14 md:pb-20 lg:pb-24",
  compact: "pt-28 pb-8 md:pb-12",
  flush: "pt-28 pb-4 md:pb-6",
} as const;

export function Section({
  id,
  children,
  className = "",
  containerClassName = "",
  muted = false,
  tone,
  size = "default",
  standalone = false,
  reveal = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  muted?: boolean;
  tone?: "default" | "muted" | "secondary";
  size?: keyof typeof SECTION_SIZE;
  standalone?: boolean;
  reveal?: boolean;
}) {
  const revealProps = useReveal();
  const resolvedTone = tone ?? (muted ? "muted" : "default");
  const toneClass =
    resolvedTone === "secondary"
      ? "bg-secondary text-secondary-foreground"
      : resolvedTone === "muted"
        ? "bg-muted/50"
        : "bg-background";
  const spacingClass = standalone ? STANDALONE_SIZE[size] : SECTION_SIZE[size];

  return (
    <m.section
      id={id}
      {...(reveal ? revealProps : {})}
      className={cn("scroll-mt-24", toneClass, spacingClass, className)}
    >
      <Container className={containerClassName}>{children}</Container>
    </m.section>
  );
}
