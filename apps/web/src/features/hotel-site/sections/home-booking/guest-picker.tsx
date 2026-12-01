import { Minus, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { HOME_BOOKING_FIELD_CLASS } from "./date-field";

export type RoomFilter = "any" | "single" | "double" | "triple";

export function GuestPicker({
  label,
  summary,
  guests,
  maxGuests,
  decreaseLabel,
  increaseLabel,
  roomTypeLabel,
  roomFilter,
  roomTypes,
  onGuestsChange,
  onRoomFilterChange,
}: {
  label: string;
  summary: string;
  guests: number;
  maxGuests: number;
  decreaseLabel: string;
  increaseLabel: string;
  roomTypeLabel: string;
  roomFilter: RoomFilter;
  roomTypes: Array<{ id: RoomFilter; label: string }>;
  onGuestsChange: (next: number) => void;
  onRoomFilterChange: (next: RoomFilter) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={HOME_BOOKING_FIELD_CLASS}>
          <Users className="size-4 shrink-0 self-start text-brand-gold" aria-hidden="true" />
          <span className="flex min-w-0 flex-col">
            <b className="truncate text-sm font-semibold leading-tight">{label}</b>
            <small className="mt-0.5 truncate text-xs text-muted-foreground">{summary}</small>
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="w-72 rounded-2xl border border-border bg-popover p-4 shadow-lift"
      >
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium">{label}</span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-8 rounded-full"
              aria-label={decreaseLabel}
              disabled={guests <= 1}
              onClick={() => onGuestsChange(Math.max(1, guests - 1))}
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </Button>
            <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
              {guests}
            </span>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-8 rounded-full"
              aria-label={increaseLabel}
              disabled={guests >= maxGuests}
              onClick={() => onGuestsChange(Math.min(maxGuests, guests + 1))}
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>
        <div className="mt-4 border-t border-border/70 pt-4">
          <p className="text-xs font-medium text-muted-foreground">{roomTypeLabel}</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {roomTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                aria-pressed={roomFilter === type.id}
                onClick={() => onRoomFilterChange(type.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  roomFilter === type.id
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
