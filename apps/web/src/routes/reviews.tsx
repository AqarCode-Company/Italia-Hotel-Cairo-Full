import { createFileRoute } from "@tanstack/react-router";
import { ReviewsSection } from "@/features/hotel-site/sections/reviews";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/reviews")({
  head: (ctx) => hotelPageHead("reviews", localeFromHeadContext(ctx)),
  component: ReviewsPage,
});

function ReviewsPage() {
  return <ReviewsSection standalone />;
}
