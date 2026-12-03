import { createFileRoute } from "@tanstack/react-router";
import { FaqSection } from "@/features/hotel-site/sections/faq";
import { SecondaryLayout } from "@/features/hotel-site/layout/secondary-layout";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/faq")({
  head: (ctx) => hotelPageHead("faq", localeFromHeadContext(ctx)),
  component: FaqPage,
});

function FaqPage() {
  return (
    <SecondaryLayout pageKey="faq">
      <FaqSection standalone />
    </SecondaryLayout>
  );
}
