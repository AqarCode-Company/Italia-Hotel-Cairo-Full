import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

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

import { Button } from "@/components/ui/button";

import { hotel } from "@/data/hotel";

import { publicValue } from "@/data/types";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { EditorialPhoto } from "../components/editorial-photo";

import { Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function LocationSection({ standalone = false }: { standalone?: boolean }) {
  const { t: tLocation, locale } = useSiteCopy("location");
  const { t: tHotel } = useSiteCopy("hotel");
  const [copied, setCopied] = useState(false);
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(tHotel("address"));
      setCopied(true);
      toast.success(tLocation("copied"));
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <Section
      id="location"
      reveal
      exactClassName={cn(
        "scroll-mt-24 bg-muted/50",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={tLocation("title")}
        subtitle={tLocation("subtitle")}
        eyebrow={tLocation("eyebrow")}
      />
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <iframe
              title={tLocation("mapTitle")}
              src={hotel.geo.mapEmbedUrl}
              className="aspect-[4/3] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <EditorialPhoto
            imageKey="skyline"
            className="overflow-hidden rounded-xl bg-muted shadow-soft"
            imgClassName="aspect-[16/9] w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-border bg-card p-7 shadow-soft md:p-9">
          <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold">
            {tLocation("address")}
          </p>
          <p className="mt-3 font-display text-3xl font-semibold">{tHotel("address")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-full">
              <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
                <MapPin className="size-4" aria-hidden="true" />
                {tLocation("openMaps")}
              </a>
            </Button>
            <Button type="button" variant="outline" className="rounded-full" onClick={copyAddress}>
              <Copy className="size-4" aria-hidden="true" />
              {copied ? tLocation("copied") : tLocation("copyAddress")}
            </Button>
          </div>
          <div className="mt-8 border-t border-border pt-6">
            <h3 className="text-sm font-semibold">{tLocation("nearby")}</h3>
            <ul className="mt-3 grid gap-3">
              {hotel.nearby.map((place) => {
                const distance = publicValue(place.distance);
                if (!distance) return null;
                return (
                  <li key={place.id} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {tLocation(`nearbyItems.${place.id}`)}
                    </span>
                    <span className="shrink-0 font-medium text-foreground">{distance}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
