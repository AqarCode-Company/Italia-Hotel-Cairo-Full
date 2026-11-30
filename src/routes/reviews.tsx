import { createFileRoute } from "@tanstack/react-router";
import { ReviewsSection } from "@/features/hotel-site/sections/reviews";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/reviews")({
  head: () => hotelPageHead("reviews"),
  component: ReviewsPage,
});

function ReviewsPage() {
  return <ReviewsSection standalone />;
}
