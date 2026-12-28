import { m } from "framer-motion";
import { eyebrow as eyebrowStyle } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useMotionTiming } from "./use-reveal";

export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  level = 2,
  align = "center",
  className = "",
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
  level?: 1 | 2;
  /** `start` when a button or photo sits beside the heading. */
  align?: "center" | "start";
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
    <div
      className={cn(
        "mb-10 max-w-2xl md:mb-12",
        align === "center" ? "mx-auto text-center" : "text-start",
        className,
      )}
    >
      {eyebrow && (
        <m.p {...reveal(0)} className={cn("mb-3", eyebrowStyle)}>
          {eyebrow}
        </m.p>
      )}
      <Heading
        {...reveal(0.08)}
        className="font-display text-balance text-4xl font-semibold leading-tight text-foreground md:text-5xl"
      >
        {title}
      </Heading>
      <m.p
        {...reveal(0.16)}
        className={cn(
          "mt-4 max-w-prose text-pretty text-sm leading-7 text-muted-foreground md:text-base",
          align === "center" && "mx-auto",
        )}
      >
        {subtitle}
      </m.p>
    </div>
  );
}
