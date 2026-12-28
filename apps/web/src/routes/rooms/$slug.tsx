import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { CategoryDetailSection } from "@/features/hotel-site/sections/category-detail";
import {
  categoryPageHead,
  hotelPageHead,
  localeFromHeadContext,
} from "@/features/hotel-site/page-head";
import {
  ALL_CATEGORY_IDS,
  ALL_UNIT_IDS,
  OLD_SLUG_TO_CATEGORY,
  type CategoryId,
} from "@/data/room-categories";

function isCategoryId(slug: string): slug is CategoryId {
  return (ALL_CATEGORY_IDS as readonly string[]).includes(slug);
}

export const Route = createFileRoute("/rooms/$slug")({
  // `room` picks one room of the type; the page itself stays one address for search engines.
  validateSearch: (search: Record<string, unknown>): { room?: string } => {
    const room = search["room"];
    return typeof room === "string" && ALL_UNIT_IDS.includes(room) ? { room } : {};
  },
  head: (ctx) => {
    const locale = localeFromHeadContext(ctx);
    const { slug } = ctx.params;
    return isCategoryId(slug) ? categoryPageHead(slug, locale) : hotelPageHead("rooms", locale);
  },
  loader: ({ params }) => {
    const { slug } = params;
    // Old slugs → permanent redirect to the matching category
    const mapped = OLD_SLUG_TO_CATEGORY[slug];
    if (mapped) {
      throw redirect({ to: "/rooms/$slug", params: { slug: mapped }, statusCode: 301 });
    }
    if (!isCategoryId(slug)) {
      throw notFound();
    }
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { room } = Route.useSearch();
  if (!isCategoryId(slug)) return null;
  return <CategoryDetailSection categoryId={slug} unitId={room} />;
}
