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

import { Card, CardContent } from "@/components/ui/card";

import { hotel } from "@/data/hotel";

import { featuredReviews, ratings } from "@/data/reviews";

import { publicFact, publicValue } from "@/data/types";

import { getConfirmedAmenities } from "@/data/amenities";

import { buildWhatsAppLink } from "@/lib/whatsapp";

import { useSiteCopy } from "../site-context-hooks";

import { LtrValue } from "../components/ltr-value";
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
} as const;

export function HomeOverview() {
  const { t: tHome } = useSiteCopy("home");
  const { t: tAmenities } = useSiteCopy("amenities");
  const { t: tReviews } = useSiteCopy("reviews");
  const { t: tHero } = useSiteCopy("hero");
  const { t: tBooking } = useSiteCopy("booking");
  const highlights = getConfirmedAmenities().slice(0, 6);
  const reviews = featuredReviews.filter((r) => r.rating.status === "verified").slice(0, 2);
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");
  const booking = ratings.find((r) => r.platform === "Booking.com" && r.status === "verified");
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
        <div className="mb-8 flex flex-wrap justify-center gap-4">
          {google && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <LtrValue className="font-display text-2xl font-semibold text-brand-gold rtl:font-body">
                {google.score.toFixed(1)}/5
              </LtrValue>
              <p className="text-xs text-muted-foreground">
                Google · {tReviews("reviewCount", { count: google.reviewCount ?? 0 })}
              </p>
            </div>
          )}
          {booking && (
            <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
              <LtrValue className="font-display text-2xl font-semibold text-brand-gold rtl:font-body">
                {booking.score.toFixed(1)}/10
              </LtrValue>
              <p className="text-xs text-muted-foreground">Booking.com · {tReviews("award")}</p>
            </div>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {reviews.map((review, i) => (
            <Card key={i} className="shadow-soft">
              <CardContent className="p-6">
                <p className="text-sm leading-7 text-muted-foreground">
                  “{tReviews(`items.${review.id}.quote`)}”
                </p>
                <p className="mt-4 text-xs font-medium text-primary">
                  {review.platform} · {review.date}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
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
