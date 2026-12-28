import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import type { StayState } from "@/lib/stays";
import { cn } from "@/lib/utils";

/** Waiting is outlined, confirmed is filled, closed is quiet. */
const STATUS_TONE: Record<StayState, string> = {
  new: "border-primary/50 text-primary",
  contacted: "border-primary/50 text-primary",
  confirmed: "border-primary bg-primary text-primary-foreground",
  ended: "border-border bg-muted text-muted-foreground",
  cancelled: "border-border bg-muted text-muted-foreground",
  no_show: "border-border bg-muted text-muted-foreground",
};

export function BookingStatusBadge({ state }: { state: StayState }) {
  const { t } = useSiteCopy("account");
  return (
    <span
      className={cn(
        "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold",
        STATUS_TONE[state],
      )}
    >
      {t(`status.${state}` as `status.${StayState}`)}
    </span>
  );
}
