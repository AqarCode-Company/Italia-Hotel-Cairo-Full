import type { ReactNode } from "react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { useReveal } from "./use-reveal";
import { SectionDivider } from "./section-divider";

const SECTION_SIZE = {
  default: "py-14 md:py-20 lg:py-24",
  compact: "py-8 md:py-12",
} as const;

/** One top offset for every page, so the title does not jump between pages. */
const PAGE_SIZE = "pt-10 pb-20 md:pt-20 md:pb-28";

export function Section({
  id,
  children,
  className = "",
  containerClassName = "",
  dividerClassName,
  muted = false,
  size = "default",
  standalone = false,
  divider = false,
  reveal = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  dividerClassName?: string;
  muted?: boolean;
  size?: keyof typeof SECTION_SIZE;
  standalone?: boolean;
  divider?: boolean;
  reveal?: boolean;
}) {
  const revealProps = useReveal();
  const toneClass = muted ? "bg-muted/50" : "bg-background";
  const dividerToneClass = muted ? "text-muted/50" : "text-background";
  const spacingClass = standalone ? PAGE_SIZE : SECTION_SIZE[size];

  return (
    <m.section
      id={id}
      {...(reveal ? revealProps : {})}
      className={cn("scroll-mt-24", divider && "relative", toneClass, spacingClass, className)}
    >
      {divider && (
        <SectionDivider
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-full z-20",
            muted ? "mb-0" : "mb-[-2px]",
            dividerClassName ?? dividerToneClass,
          )}
        />
      )}
      <Container className={containerClassName}>{children}</Container>
    </m.section>
  );
}
