import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/legal-notice")({
  head: (ctx) => hotelPageHead("legal-notice", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "legal-notice")) throw notFound();
  },
  component: LegalNoticePage,
});

function LegalNoticePage() {
  return <PolicyPage pageKey="legal-notice" />;
}
