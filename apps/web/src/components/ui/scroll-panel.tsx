import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A rounded panel whose content scrolls inside it. The panel carries the border,
 * radius and padding; only the inner box scrolls, so the scrollbar can never
 * cross the rounded corners. The 4px bleed keeps focus rings from being cut off.
 * `footer` stays visible below the scrolling part.
 */
export function ScrollPanel({
  className,
  contentClassName,
  footer,
  children,
}: {
  className?: string;
  contentClassName?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col overflow-hidden", className)}>
      <div
        className={cn(
          "-m-1 min-h-0 flex-1 overflow-y-auto overscroll-y-contain p-1",
          contentClassName,
        )}
      >
        {children}
      </div>
      {footer}
    </div>
  );
}
