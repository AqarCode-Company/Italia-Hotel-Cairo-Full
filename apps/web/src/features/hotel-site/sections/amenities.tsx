import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CookingPot,
  Copy,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

import { getPublishedAmenities } from "@/lib/published";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { EditorialPhoto } from "../components/editorial-photo";

import { RevealItem, Section } from "../components/section";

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
} as const;

export function AmenitiesSection({ standalone = false }: { standalone?: boolean }) {
  const { t: tAmenities, locale } = useSiteCopy("amenities");
  const publishedAmenities = getPublishedAmenities();
  const groups = [
    {
      title: tAmenities("groups.inRoom"),
      ids: ["ac", "satellite-tv", "private-bathroom", "kettle"],
    },
    {
      title: tAmenities("groups.services"),
      ids: ["front-desk-24", "security-24", "luggage-storage", "laundry", "currency-exchange"],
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
    <Section
      id="amenities"
      reveal
      exactClassName={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={tAmenities("title")}
        subtitle={tAmenities("subtitle")}
        eyebrow={tAmenities("eyebrow")}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {groups.map((group, index) => (
          <RevealItem
            key={group.title}
            index={index}
            className="rounded-xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
          >
            <h3 className="font-display text-2xl font-semibold">{group.title}</h3>
            <ul className="mt-5 space-y-4">
              {group.items.map((amenity) => {
                const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
                return (
                  <li key={amenity.id} className="flex items-start gap-3 text-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-brand-gold">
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
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <EditorialPhoto
          imageKey="breakfast"
          className="overflow-hidden rounded-xl bg-card shadow-soft"
          imgClassName="aspect-[16/9] w-full object-cover"
        />
        <EditorialPhoto
          imageKey="food-2"
          className="overflow-hidden rounded-xl bg-card shadow-soft"
          imgClassName="aspect-[16/9] w-full object-cover"
        />
      </div>
    </Section>
  );
}
