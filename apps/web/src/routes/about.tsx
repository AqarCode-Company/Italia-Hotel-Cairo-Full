import { createFileRoute, notFound } from "@tanstack/react-router";
import { policyMode } from "@/data/policies";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { PolicyPage } from "@/features/hotel-site/sections/policy-page";
import { WelcomeStorySection } from "@/features/hotel-site/sections/welcome-story";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/about")({
  head: (ctx) => hotelPageHead("about", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage(policyMode, "about")) throw notFound();
  },
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PolicyPage pageKey="about" />
      <WelcomeStorySection muted />
    </>
  );
}
