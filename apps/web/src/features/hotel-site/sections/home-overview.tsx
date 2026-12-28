import { useRef } from "react";
import { Button } from "@/components/ui/button";

import { hotel } from "@/data/hotel";

import { photoByKey } from "@/data/gallery";
import { publicFact, publicValue } from "@/data/types";

import { getConfirmedAmenities } from "@/data/amenities";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context-hooks";

import { AmenityGrid } from "../components/amenity-grid";
import { CityBackdrop } from "../components/city-backdrop";
import { Section } from "../components/section";
import { SkeletonImage } from "../components/skeleton-image";

import { SectionHeading } from "../components/section-heading";
import { GuestGallery } from "./guest-gallery";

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
      <Section muted>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          {lounge && (
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted lg:rounded-4xl">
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
            <SectionHeading
              align="start"
              eyebrow={tAmenities("eyebrow")}
              title={tAmenities("title")}
              subtitle={tAmenities("subtitle")}
              className="mb-0 md:mb-0"
            />
            <AmenityGrid amenities={highlights} className="mt-6 sm:grid-cols-3 lg:grid-cols-2" />
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow={tReviews("eyebrow")}
          title={tHome("reviewsTeaser")}
          subtitle={tReviews("subtitle")}
        />
        <GuestGallery />
      </Section>

      <Section muted>
        <div
          ref={ctaRef}
          className="relative isolate overflow-hidden rounded-2xl px-6 py-16 text-center md:py-24 lg:rounded-4xl"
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
              <Button asChild size="lg">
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
                  className="border-white/50 bg-transparent text-white hover:bg-white/15"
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
