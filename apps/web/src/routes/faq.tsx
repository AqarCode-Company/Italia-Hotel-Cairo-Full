import { createFileRoute } from "@tanstack/react-router";
import { FaqSection } from "@/features/hotel-site/sections/faq";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/faq")({
  head: (ctx) => hotelPageHead("faq", localeFromHeadContext(ctx)),
  component: FaqPage,
});

function FaqPage() {
  return <FaqSection standalone />;
}
