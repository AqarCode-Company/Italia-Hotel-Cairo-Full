import { notFound } from "@tanstack/react-router";
import { policyMode, type PolicyPageKey } from "@/data/policies";
import { getPolicyPage } from "@/lib/published";
import { hotelPageHead, localeFromHeadContext } from "./page-head";
import { PolicyPage } from "./sections/policy-page";
import { SecondaryLayout } from "./layout/secondary-layout";

export function policyRoute(pageKey: PolicyPageKey) {
  return {
    head: (ctx: Parameters<typeof localeFromHeadContext>[0]) =>
      hotelPageHead(pageKey, localeFromHeadContext(ctx)),
    beforeLoad: () => {
      if (!getPolicyPage(policyMode, pageKey)) throw notFound();
    },
    component: function PolicyRouteComponent() {
      return (
        <SecondaryLayout pageKey={pageKey}>
          <PolicyPage pageKey={pageKey} />
        </SecondaryLayout>
      );
    },
  };
}
