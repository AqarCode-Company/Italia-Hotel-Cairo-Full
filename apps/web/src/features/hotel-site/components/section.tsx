import type { ReactNode } from "react";
import { m } from "framer-motion";
import { pageSpacing, sectionSpacing } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { useReveal } from "./use-reveal";
import { SectionDivider } from "./section-divider";

export function Section({
  id,
  children,
  className = "",
  muted = false,
  standalone = false,
  reveal = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  muted?: boolean;
  standalone?: boolean;
  reveal?: boolean;
}) {
  const revealProps = useReveal();
  const toneClass = muted ? "bg-muted/50" : "bg-background";
  const spacingClass = standalone ? pageSpacing : sectionSpacing;

  return (
    <m.section
      id={id}
      {...(reveal ? revealProps : {})}
      className={cn("scroll-mt-24", muted && "relative", toneClass, spacingClass, className)}
    >
      {muted && (
        <>
          <SectionDivider className="pointer-events-none absolute inset-x-0 bottom-full z-20 text-muted/50" />
          {/* The next section rises into this one with the same curve. */}
          <SectionDivider className="pointer-events-none absolute inset-x-0 bottom-0 text-background" />
        </>
      )}
      <Container>{children}</Container>
    </m.section>
  );
}
