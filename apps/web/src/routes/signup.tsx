import { createFileRoute, redirect } from "@tanstack/react-router";

import { authPageHead } from "@/features/auth/auth-head";
import { AuthPage } from "@/features/auth/auth-page";
import { localeFromHeadContext } from "@/features/hotel-site/page-head";
import { safeNextPath } from "@/lib/auth/session";

export const Route = createFileRoute("/signup")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => {
    const raw = search["next"];
    return typeof raw === "string" ? { next: safeNextPath(raw) } : {};
  },
  beforeLoad: ({ context, search }) => {
    if (context.user) throw redirect({ href: search.next ?? "/account" });
  },
  head: (ctx) => authPageHead(localeFromHeadContext(ctx)),
  component: SignupPage,
});

function SignupPage() {
  const { next } = Route.useSearch();
  return <AuthPage initialMode="signup" next={next ?? "/account"} />;
}
