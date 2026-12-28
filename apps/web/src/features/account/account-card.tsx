import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** One block of the account page: a title, a line that explains it, and its content. */
export function AccountCard({
  title,
  body,
  action,
  className,
  children,
}: {
  title: string;
  body?: string | undefined;
  /** Sits beside the title. */
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Card className={cn("grid content-start gap-5 p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="font-display text-2xl font-semibold leading-tight text-foreground">
            {title}
          </h2>
          {body ? (
            <p className="max-w-prose text-sm leading-6 text-muted-foreground">{body}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}
