import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/hotel-policies")({
  head: (ctx) => hotelPageHead("hotel-policies", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "hotel-policies")) throw notFound();
  },
  component: HotelPoliciesPage,
});

function HotelPoliciesPage() {
  return <PolicyPage pageKey="hotel-policies" />;
}
