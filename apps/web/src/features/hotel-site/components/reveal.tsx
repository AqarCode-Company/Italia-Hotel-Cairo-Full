import type { ReactNode } from "react";
import { m } from "framer-motion";
import { useMotionTiming } from "./use-reveal";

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
  const timing = useMotionTiming();
  return (
    <m.div
      initial={{ opacity: 0, y: 28, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={timing(0.68, Math.min(index * step, 0.36))}
      className={className}
    >
      {children}
    </m.div>
  );
}
