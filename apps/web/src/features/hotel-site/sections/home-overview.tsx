import { useRef } from "react";
import {
  Banknote,
  Bath,
  Briefcase,
  Car,
  Check,
  Clock3,
  Coffee,
  CookingPot,
  ShieldCheck,
  Shirt,
  Snowflake,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { hotel } from "@/data/hotel";

import { photoByKey } from "@/data/gallery";
import { publicFact, publicValue } from "@/data/types";

import { getConfirmedAmenities } from "@/data/amenities";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context-hooks";

import { CityBackdrop } from "../components/city-backdrop";
import { RevealItem } from "../components/reveal";
import { Section } from "../components/section";
import { SkeletonImage } from "../components/skeleton-image";

import { SectionHeading } from "../components/section-heading";
import { GuestGallery } from "./guest-gallery";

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

export function HomeOverview() {
  const { t: tHome } = useSiteCopy("home");
  const { t: tAmenities } = useSiteCopy("amenities");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tHero } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tGallery } = useSiteCopy("gallery");
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const lounge = photoByKey("lounge");
  const highlights = getConfirmedAmenities().slice(0, 6);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const landline = publicFact(hotel.contact.landline);

  return (
    <>
      <Section divider className="pb-16 md:pb-20">
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          {lounge && (
            <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-muted lg:rounded-[2.25rem]">
              <SkeletonImage
                url={lounge.url}
                usage="editorial"
                alt={tGallery(`items.${lounge.key}.alt`)}
                width="1200"
                height="900"
                className="size-full object-cover"
              />
            </div>
          )}
          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
              {tAmenities("title")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground md:text-base">
              {tAmenities("subtitle")}
            </p>
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {highlights.map((amenity, index) => {
                const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
                return (
                  <li key={amenity.id}>
                    <RevealItem index={index} className="flex items-center gap-4 py-4">
                      <Icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
                      <span className="text-base font-medium md:text-lg">
                        {tAmenities(`items.${amenity.id}`)}
                      </span>
                    </RevealItem>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Section>

      <Section muted divider className="pb-16 md:pb-20">
        <SectionHeading
          eyebrow={tReviews("eyebrow")}
          title={tHome("reviewsTeaser")}
          subtitle={tReviews("subtitle")}
        />
        <GuestGallery />
      </Section>

      <Section size="compact">
        <div
          ref={ctaRef}
          className="relative isolate overflow-hidden rounded-3xl px-6 py-16 text-center md:py-24 lg:rounded-[2.25rem]"
        >
          <CityBackdrop target={ctaRef} offset={["start end", "end start"]} />
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative">
            <h2 className="font-display text-4xl font-semibold text-white md:text-5xl">
              {tHome("finalCta")}
            </h2>
            <p className="mx-auto mt-4 max-w-prose text-sm leading-7 text-white/80">
              {tHome("finalCtaBody")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <a
                  href={
                    whatsapp ? buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix")) : "/contact"
                  }
                  target={whatsapp ? "_blank" : undefined}
                  rel={whatsapp ? "noreferrer" : undefined}
                >
                  {tHero("ctaPrimary")}
                </a>
              </Button>
              {landline && (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/50 bg-transparent text-white hover:bg-white/15"
                >
                  <a href={`tel:${landline.value}`}>{tBooking("callUs")}</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
