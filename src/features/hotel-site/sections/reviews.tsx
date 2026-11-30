import { useCallback, useEffect, useState, type FormEvent } from "react";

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

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { featuredReviews, ratings } from "@/data/reviews";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function ReviewsSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const [filter, setFilter] = useState("all");
  const verifiedRatings = ratings.filter((rating) => rating.status === "verified");
  const featuredRatings = verifiedRatings.filter((rating) =>
    ["Google", "Booking.com"].includes(rating.platform),
  );
  const reviews = featuredReviews.filter((review) => review.rating.status === "verified");
  const filtered =
    filter === "all"
      ? reviews
      : reviews.filter((review) => review.platform.toLowerCase().includes(filter.toLowerCase()));
  return (
    <Section
      id="reviews"
      reveal
      exactClassName={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="hotel-container px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={t("sections.reviews.title")}
        subtitle={t("sections.reviews.subtitle")}
        eyebrow={t("sections.reviews.eyebrow")}
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        {featuredRatings.map((rating) => (
          <div
            key={rating.platform}
            className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-5 shadow-soft"
          >
            <div>
              <p className="text-sm font-semibold">{rating.platform}</p>
              {rating.reviewCount !== null && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("reviews.reviewCount", { count: rating.reviewCount })}
                </p>
              )}
              {rating.note && (
                <p className="mt-1 text-xs text-muted-foreground">{t("reviews.award")}</p>
              )}
            </div>
            <div className="flex items-baseline gap-1 text-brand-gold">
              <Star className="size-4 fill-current" aria-hidden="true" />
              <span className="font-display text-3xl font-semibold">{rating.score.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">/{rating.outOf}</span>
            </div>
          </div>
        ))}
      </div>
      {standalone && (
        <div className="mb-6 flex flex-wrap gap-2">
          {["all", "Google", "Booking.com", "Trip"].map((value) => (
            <Button
              key={value}
              type="button"
              variant={filter === value ? "default" : "outline"}
              size="sm"
              className="rounded-full"
              onClick={() => setFilter(value)}
            >
              {value === "all" ? t("reviews.filterAll") : value}
            </Button>
          ))}
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-3">
        {filtered.map((review) => (
          <Card
            key={`${review.platform}-${review.date}`}
            className="border-border/80 bg-card shadow-soft"
          >
            <CardContent className="p-6">
              <div
                className="mb-4 flex gap-1 text-brand-gold"
                aria-label={t("reviews.stars", { count: review.rating.value })}
              >
                {Array.from({ length: review.outOf }, (_, index) => (
                  <Star
                    key={index}
                    className={`size-4 ${index < Math.round(review.rating.value) ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="min-h-28 text-sm leading-7 text-foreground">
                “{review.quote[locale]}”
              </blockquote>
              <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
                {t("reviews.source", { platform: review.platform, date: review.date })}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </Section>
  );
}
