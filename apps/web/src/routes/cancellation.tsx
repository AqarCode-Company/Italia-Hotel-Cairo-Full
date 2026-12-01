import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/cancellation")({
  head: (ctx) => hotelPageHead("cancellation", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "cancellation")) throw notFound();
  },
  component: CancellationPage,
});

function CancellationPage() {
  return <PolicyPage pageKey="cancellation" />;
}
