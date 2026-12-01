import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const HEADING_EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  level = 2,
  inverse = false,
  className = "",
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  level?: 1 | 2;
  inverse?: boolean;
  className?: string | undefined;
}) {
  const reduceMotion = useReducedMotion();
  const Heading = level === 1 ? motion.h1 : motion.h2;
  const reveal = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.25 },
          transition: { duration: 0.65, delay, ease: HEADING_EASE },
        };

  return (
    <div className={cn("mx-auto mb-10 max-w-2xl text-center md:mb-12", className)}>
      <motion.p
        {...reveal(0)}
        className="mb-3 text-xs font-semibold uppercase tracking-eyebrow text-brand-gold"
      >
        {eyebrow}
      </motion.p>
      <Heading
        {...reveal(0.08)}
        className={cn(
          "font-display text-balance text-4xl font-semibold leading-tight md:text-5xl",
          inverse ? "text-secondary-foreground" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      <motion.p
        {...reveal(0.16)}
        className={cn(
          "mx-auto mt-4 max-w-prose text-pretty text-sm leading-7 md:text-base",
          inverse ? "text-secondary-foreground/75" : "text-muted-foreground",
        )}
      >
        {subtitle}
      </motion.p>
    </div>
  );
}
