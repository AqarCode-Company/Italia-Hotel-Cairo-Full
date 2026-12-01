import type { Fact } from "./types";

export interface RatingSummary {
  platform: string;
  score: number;
  outOf: number;
  reviewCount: number | null;
  status: "verified" | "unconfirmed";
}

export const ratings: RatingSummary[] = [
  { platform: "Google", score: 4.4, outOf: 5, reviewCount: 52, status: "verified" },
  { platform: "Booking.com", score: 8.8, outOf: 10, reviewCount: null, status: "verified" },
  { platform: "Agoda", score: 7.5, outOf: 10, reviewCount: 215, status: "verified" },
  { platform: "Expedia", score: 9.4, outOf: 10, reviewCount: null, status: "verified" },
  { platform: "Trip.com", score: 6.8, outOf: 10, reviewCount: 17, status: "verified" },
  { platform: "TripAdvisor", score: 4, outOf: 5, reviewCount: 8, status: "verified" },
];

export interface FeaturedReview {
  id: string;
  platform: string;
  date: string;
  rating: Fact<number>;
  outOf: number;
}

export const featuredReviews: FeaturedReview[] = [
  {
    id: "trip-com-2026-10",
    platform: "Trip.com",
    date: "2026-10-01",
    rating: { value: 4.5, status: "verified" },
    outOf: 5,
  },
  {
    id: "tripadvisor-trip-com-2025-07",
    platform: "TripAdvisor / Trip.com",
    date: "2025-07-01",
    rating: { value: 5, status: "verified" },
    outOf: 5,
  },
  {
    id: "tripadvisor-2026-01",
    platform: "TripAdvisor",
    date: "2026-01-01",
    rating: { value: 3, status: "verified" },
    outOf: 5,
  },
];
