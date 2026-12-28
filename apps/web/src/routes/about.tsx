import { createFileRoute, notFound } from "@tanstack/react-router";
import { SecondaryLayout } from "@/features/hotel-site/layout/secondary-layout";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { AboutSection } from "@/features/hotel-site/sections/about";
import { getPolicyPage } from "@/lib/published";

export const Route = createFileRoute("/about")({
  head: (ctx) => hotelPageHead("about", localeFromHeadContext(ctx)),
  beforeLoad: () => {
    if (!getPolicyPage("about")) throw notFound();
  },
  component: AboutPage,
});

function AboutPage() {
  return (
    <SecondaryLayout pageKey="about">
      <AboutSection />
    </SecondaryLayout>
  );
}
