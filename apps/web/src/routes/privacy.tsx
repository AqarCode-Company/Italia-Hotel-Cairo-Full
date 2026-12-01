import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/privacy")({
  head: (ctx) => hotelPageHead("privacy", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "privacy")) throw notFound();
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  return <PolicyPage pageKey="privacy" />;
}
