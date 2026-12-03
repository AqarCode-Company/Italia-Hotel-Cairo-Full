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

import { publicFact, publicValue } from "@/data/types";

import { getConfirmedAmenities } from "@/data/amenities";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context-hooks";

import { Section } from "../components/section";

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
  const highlights = getConfirmedAmenities().slice(0, 6);
  const whatsapp = publicValue(hotel.contact.whatsapp);
  const landline = publicFact(hotel.contact.landline);

  return (
    <>
      <Section size="compact" divider className="pb-16 md:pb-20">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((amenity) => {
            const Icon = iconByName[amenity.icon as keyof typeof iconByName] ?? Check;
            return (
              <div
                key={amenity.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-soft"
              >
                <Icon className="size-5 text-brand-gold" aria-hidden="true" />
                <span className="text-sm font-medium">{tAmenities(`items.${amenity.id}`)}</span>
              </div>
            );
          })}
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

      <Section
        tone="secondary"
        divider
        dividerClassName="text-brand-gold"
        containerClassName="text-center"
        className="bg-brand-gold"
      >
        <h2 className="font-display text-4xl font-semibold text-white md:text-5xl">
          {tHome("finalCta")}
        </h2>
        <p className="mx-auto mt-4 max-w-prose text-sm leading-7 text-white/80">
          {tHome("finalCtaBody")}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-foreground px-6 text-background hover:bg-foreground/90"
          >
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
      </Section>
    </>
  );
}
