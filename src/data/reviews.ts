import type { Fact } from "./types";

export interface RatingSummary {
  platform: string;
  score: number;
  outOf: number;
  reviewCount: number | null;
  note?: string;
  status: "verified" | "unconfirmed";
}

export const ratings: RatingSummary[] = [
  { platform: "Google", score: 4.4, outOf: 5, reviewCount: 52, status: "verified" },
  {
    platform: "Booking.com",
    score: 8.8,
    outOf: 10,
    reviewCount: null,
    note: "Traveller Review Award 2026",
    status: "verified",
  },
  { platform: "Agoda", score: 7.5, outOf: 10, reviewCount: 215, status: "verified" },
  { platform: "Expedia", score: 9.4, outOf: 10, reviewCount: null, status: "verified" },
  { platform: "Trip.com", score: 6.8, outOf: 10, reviewCount: 17, status: "verified" },
  { platform: "TripAdvisor", score: 4, outOf: 5, reviewCount: 8, status: "verified" },
];

export interface FeaturedReview {
  quote: { en: string; ar: string };
  platform: string;
  date: string;
  rating: Fact<number>;
  outOf: number;
}

export const featuredReviews: FeaturedReview[] = [
  {
    quote: {
      en: "The Egyptian breakfast is made to order, the location is perfect and the staff are great.",
      ar: "الفطار المصري بيتحضر على الطلب، والموقع ممتاز، والستاف تحفة.",
    },
    platform: "Trip.com",
    date: "Oct 2026",
    rating: { value: 4.5, status: "verified" },
    outOf: 5,
  },
  {
    quote: {
      en: "Close to the metro station, friendly staff and helpful owner, fast Wi-Fi and fair price.",
      ar: "قريب من محطة المترو، ستاف ودود والمالك متعاون، واي فاي سريع وسعر مناسب.",
    },
    platform: "TripAdvisor / Trip.com",
    date: "Jul 2025",
    rating: { value: 5, status: "verified" },
    outOf: 5,
  },
  {
    quote: {
      en: "Old building in an alley with an old elevator — but the rooms themselves are clean and quiet.",
      ar: "عمارة قديمة في زقاق وأسانسير قديم، بس الغرف نفسها نظيفة وهادية.",
    },
    platform: "TripAdvisor",
    date: "Jan 2026",
    rating: { value: 3, status: "verified" },
    outOf: 5,
  },
];
