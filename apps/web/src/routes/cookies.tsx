import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/cookies")({
  head: (ctx) => hotelPageHead("cookies", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "cookies")) throw notFound();
  },
  component: CookiesPage,
});

function CookiesPage() {
  return <PolicyPage pageKey="cookies" />;
}
