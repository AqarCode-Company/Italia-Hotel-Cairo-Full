import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/accessibility")({
  head: (ctx) => hotelPageHead("accessibility", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "accessibility")) throw notFound();
  },
  component: AccessibilityPage,
});

function AccessibilityPage() {
  return <PolicyPage pageKey="accessibility" />;
}
