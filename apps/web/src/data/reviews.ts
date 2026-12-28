import type { Fact, Locale } from "./types";

export interface RatingSummary {
  platform: string;
  score: number;
  outOf: number;
  reviewCount: number | null;
  status: "verified" | "unconfirmed";
}

export const ratings: RatingSummary[] = [
  { platform: "Google", score: 4.2, outOf: 5, reviewCount: 53, status: "verified" },
  { platform: "Booking.com", score: 7.2, outOf: 10, reviewCount: 202, status: "verified" },
  { platform: "Agoda", score: 7.4, outOf: 10, reviewCount: 225, status: "verified" },
  { platform: "Expedia", score: 9.4, outOf: 10, reviewCount: 3, status: "verified" },
  { platform: "Trip.com", score: 7.2, outOf: 10, reviewCount: 20, status: "verified" },
  // Skyscanner, which republishes TripAdvisor reviews, shows 2.9 from 8. Confirm on TripAdvisor.
  { platform: "TripAdvisor", score: 4, outOf: 5, reviewCount: 8, status: "unconfirmed" },
];

/** Quotes in reviews.json are the guests' own words, or excerpts of them. Never paraphrase. */
export interface FeaturedReview {
  id: string;
  platform: string;
  date: string;
  /** Language the guest wrote in; the other language is marked as translated. */
  language: Locale;
  rating: Fact<number>;
  outOf: number;
}

export const featuredReviews: FeaturedReview[] = [
  {
    id: "trip-com-2026-10",
    platform: "Trip.com",
    date: "2026-10-12",
    language: "en",
    rating: { value: 4.5, status: "verified" },
    outOf: 5,
  },
  {
    id: "google-2026-02",
    platform: "Google",
    date: "2026-02-04",
    language: "ar",
    rating: { value: 4, status: "verified" },
    outOf: 5,
  },
  {
    id: "google-2025-11",
    platform: "Google",
    date: "2025-11-27",
    language: "en",
    rating: { value: 4, status: "verified" },
    outOf: 5,
  },
];
