import { useState } from "react";

import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";

import { featuredReviews, ratings } from "@/data/reviews";

import { surface, selectedPill } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

import { useSiteCopy } from "../site-context-hooks";
import { getDateLocale } from "@/i18n/date-locale";
import { format, parseISO } from "date-fns";

import { LtrValue } from "../components/ltr-value";

import { SectionHeading } from "../components/section-heading";

export function ReviewsSection() {
  const { t: tReviews, locale } = useSiteCopy("reviews");
  const [filter, setFilter] = useState("all");
  const verifiedRatings = ratings.filter((rating) => rating.status === "verified");
  const reviews = featuredReviews.filter((review) => review.rating.status === "verified");
  const platforms = [...new Set(reviews.map((review) => review.platform))];
  const filtered =
    filter === "all" ? reviews : reviews.filter((review) => review.platform === filter);
  return (
    <>
      <SectionHeading
        level={1}
        title={tReviews("title")}
        subtitle={tReviews("subtitle")}
        eyebrow={tReviews("eyebrow")}
      />
      <ul className={"grid gap-4 sm:grid-cols-2"}>
        {verifiedRatings.map((rating) => (
          <li
            key={rating.platform}
            className={cn(surface, "flex items-center justify-between gap-4 p-5")}
          >
            <div>
              <p className="font-semibold">{rating.platform}</p>
              {rating.reviewCount !== null && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {tReviews("reviewCount", { count: rating.reviewCount })}
                </p>
              )}
            </div>
            <LtrValue className="flex items-baseline gap-1.5 text-brand-gold">
              <Star className="size-4 fill-current" aria-hidden="true" />
              <span className="font-display text-3xl font-semibold">{rating.score.toFixed(1)}</span>
              <span className="text-sm text-muted-foreground">/{rating.outOf}</span>
            </LtrValue>
          </li>
        ))}
      </ul>
      <div className="mb-4 mt-10 flex flex-wrap gap-2">
        {["all", ...platforms].map((value) => (
          <Button
            key={value}
            type="button"
            variant="outline"
            size="sm"

            className={cn(filter === value && selectedPill)}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {value === "all" ? tReviews("filterAll") : value}
          </Button>
        ))}
      </div>
      <div className="grid gap-4">
        {filtered.map((review) => (
          <figure key={review.id} className={cn(surface, "p-5 md:p-8")}>
            <div
              role="img"
              className="flex gap-1 text-brand-gold"
              aria-label={tReviews("stars", { count: review.rating.value })}
            >
              {Array.from({ length: review.outOf }, (_, index) => (
                <Star
                  key={index}
                  className={cn(
                    "size-4",
                    index < Math.floor(review.rating.value) && "fill-current",
                  )}
                  aria-hidden="true"
                />
              ))}
            </div>
            <blockquote className="mt-3 text-pretty leading-8">
              “{tReviews(`items.${review.id}.quote`)}”
            </blockquote>
            <figcaption className="mt-3 text-xs text-muted-foreground">
              {tReviews("source", {
                platform: review.platform,
                date: format(parseISO(review.date), "MMM yyyy", {
                  locale: getDateLocale(locale),
                }),
              })}
              {review.language !== locale && ` · ${tReviews("translated")}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
