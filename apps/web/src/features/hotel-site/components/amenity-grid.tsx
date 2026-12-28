import {
  ArrowUpDown,
  Banknote,
  Bath,
  Briefcase,
  Car,
  Check,
  Clock3,
  Coffee,
  CookingPot,
  Map,
  ShieldCheck,
  Shirt,
  Snowflake,
  Sparkles,
  Tv,
  UtensilsCrossed,
  Wifi,
  type LucideIcon,
} from "lucide-react";

import type { Amenity } from "@/data/amenities";
import { surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { RevealItem } from "./reveal";

const iconByName: Record<string, LucideIcon> = {
  ArrowUpDown,
  Wifi,
  Clock3,
  ShieldCheck,
  Snowflake,
  Tv,
  Bath,
  Coffee,
  UtensilsCrossed,
  CookingPot,
  Car,
  Briefcase,
  Shirt,
  Banknote,
  Map,
  Sparkles,
};

/** Amenities as tiles; `className` sets how many fit in a row on wide screens. */
export function AmenityGrid({
  amenities,
  className,
}: {
  amenities: readonly Amenity[];
  className?: string;
}) {
  const { t: tAmenities } = useSiteCopy("amenities");
  return (
    <ul className={cn("grid grid-cols-2 gap-3 md:gap-4", className)}>
      {amenities.map((amenity, index) => {
        const Icon = iconByName[amenity.icon] ?? Check;
        return (
          <li key={amenity.id}>
            <RevealItem index={index} className={cn(surface, "h-full p-4 md:p-5")}>
              <span className="grid size-10 place-items-center rounded-full bg-muted text-brand-gold">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-medium leading-6 md:text-base">
                {tAmenities(`items.${amenity.id}`)}
              </p>
            </RevealItem>
          </li>
        );
      })}
    </ul>
  );
}
