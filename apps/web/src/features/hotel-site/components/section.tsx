import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";

export function useReveal(delay = 0) {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (reduceMotion || !mounted) return {};
  return {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -10% 0px", amount: 0.08 },
    transition: {
      duration: 0.58,
      delay,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  };
}

export function Section({
  id,
  children,
  className = "",
  exactClassName,
  containerClassName = "",
  muted = false,
  reveal = false,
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
