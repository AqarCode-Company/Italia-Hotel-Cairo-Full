import {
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
} from "lucide-react";

import { getConfirmedAmenities } from "@/data/amenities";

import { photoSurface, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";

import { EditorialPhoto } from "../components/editorial-photo";

import { RevealItem } from "../components/reveal";
import { Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

const iconByName = {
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
} as const;

export function AmenitiesSection() {
  const { t: tAmenities } = useSiteCopy("amenities");
  const publishedAmenities = getConfirmedAmenities();
  const groups = [
    {
      title: tAmenities("groups.inRoom"),
      ids: ["ac", "satellite-tv", "private-bathroom", "kettle"],
    },
    {
      title: tAmenities("groups.services"),
      ids: [
        "front-desk-24",
        "security-24",
        "luggage-storage",
        "housekeeping",
        "laundry",
        "tours-tickets",
        "currency-exchange",
      ],
    },
    {
      title: tAmenities("groups.diningFacilities"),
      ids: ["breakfast", "shared-kitchen", "airport-transfer", "elevator", "wifi"],
    },
  ]
    .map((group) => ({
      title: group.title,
      items: publishedAmenities.filter((a) => group.ids.includes(a.id)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Section id="amenities" standalone>
      <SectionHeading
        level={1}
        title={tAmenities("title")}
        subtitle={tAmenities("subtitle")}
        eyebrow={tAmenities("eyebrow")}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {groups.map((group, index) => (
          <RevealItem key={group.title} index={index} className={cn(surface, "p-6 md:p-8")}>
            <h2 className="font-display text-2xl font-semibold">{group.title}</h2>
            <ul className="mt-5 space-y-4">
              {group.items.map((amenity) => {
                const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
                return (
                  <li key={amenity.id} className="flex items-start gap-3 text-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-brand-gold">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="pt-1.5">{tAmenities(`items.${amenity.id}`)}</span>
                  </li>
                );
              })}
            </ul>
          </RevealItem>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <EditorialPhoto
          imageKey="lounge"
          className={photoSurface}
          imgClassName="aspect-[16/9] w-full object-cover"
        />
        <EditorialPhoto
          imageKey="breakfast"
          className={photoSurface}
          imgClassName="aspect-[16/9] w-full object-cover"
        />
      </div>
    </Section>
  );
}
