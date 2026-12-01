import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/how-to-book")({
  head: (ctx) => hotelPageHead("how-to-book", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "how-to-book")) throw notFound();
  },
  component: HowToBookPage,
});

function HowToBookPage() {
  return <PolicyPage pageKey="how-to-book" />;
}
