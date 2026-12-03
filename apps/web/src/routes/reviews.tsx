import { createFileRoute } from "@tanstack/react-router";
import { ReviewsSection } from "@/features/hotel-site/sections/reviews";
import { SecondaryLayout } from "@/features/hotel-site/layout/secondary-layout";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/reviews")({
  head: (ctx) => hotelPageHead("reviews", localeFromHeadContext(ctx)),
  component: ReviewsPage,
});

function ReviewsPage() {
  return (
    <SecondaryLayout pageKey="reviews">
      <ReviewsSection standalone />
    </SecondaryLayout>
  );
}
