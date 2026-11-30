import { createFileRoute } from "@tanstack/react-router";
import { FaqSection } from "@/features/hotel-site/sections/faq";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/faq")({
  head: () => hotelPageHead("faq"),
  component: FaqPage,
});

function FaqPage() {
  return <FaqSection standalone />;
}
