import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Isolates LTR values (phone numbers, emails, scores) inside RTL Arabic layouts. */
export function LtrValue({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <bdi dir="ltr" className={cn("inline-block", className)} {...props} />;
}
