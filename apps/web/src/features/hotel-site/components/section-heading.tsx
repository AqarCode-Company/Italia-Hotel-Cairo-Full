import { m } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMotionTiming } from "./use-reveal";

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
  const timing = useMotionTiming();
  const Heading = level === 1 ? m.h1 : m.h2;
  const reveal = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: timing(0.65, delay),
  });

  return (
    <div className={cn("mx-auto mb-10 max-w-2xl text-center md:mb-12", className)}>
      <m.p
        {...reveal(0)}
        className="mb-3 text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal"
      >
        {eyebrow}
      </m.p>
      <Heading
        {...reveal(0.08)}
        className={cn(
          "font-display text-balance text-4xl font-semibold leading-tight md:text-5xl",
          inverse ? "text-secondary-foreground" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      <m.p
        {...reveal(0.16)}
        className={cn(
          "mx-auto mt-4 max-w-prose text-pretty text-sm leading-7 md:text-base",
          inverse ? "text-secondary-foreground/75" : "text-muted-foreground",
        )}
      >
        {subtitle}
      </m.p>
    </div>
  );
}
