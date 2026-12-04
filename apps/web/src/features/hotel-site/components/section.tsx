import type { ReactNode } from "react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { useReveal } from "./use-reveal";
import { SectionDivider } from "./section-divider";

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
  dividerClassName,
  muted = false,
  tone,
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
  tone?: "default" | "muted" | "secondary";
  size?: keyof typeof SECTION_SIZE;
  standalone?: boolean;
  divider?: boolean;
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
  const dividerToneClass =
    resolvedTone === "secondary"
      ? "text-secondary"
      : resolvedTone === "muted"
        ? "text-muted/50"
        : "text-background";
  const spacingClass = standalone ? STANDALONE_SIZE[size] : SECTION_SIZE[size];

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
            resolvedTone === "muted" ? "mb-0" : "mb-[-2px]",
            dividerClassName ?? dividerToneClass,
          )}
        />
      )}
      <Container className={containerClassName}>{children}</Container>
    </m.section>
  );
}
