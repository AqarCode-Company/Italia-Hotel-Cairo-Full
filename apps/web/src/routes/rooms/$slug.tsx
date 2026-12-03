import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { CategoryDetailSection } from "@/features/hotel-site/sections/category-detail";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";
import { ALL_CATEGORY_IDS, OLD_SLUG_TO_CATEGORY, type CategoryId } from "@/data/room-categories";

export const Route = createFileRoute("/rooms/$slug")({
  head: (ctx) => hotelPageHead("rooms", localeFromHeadContext(ctx)),
  loader: ({ params }) => {
    const { slug } = params;
    // Old slugs → permanent redirect to the matching category
    const mapped = OLD_SLUG_TO_CATEGORY[slug];
    if (mapped) {
      throw redirect({ to: "/rooms/$slug", params: { slug: mapped }, statusCode: 301 });
    }
    if (!(ALL_CATEGORY_IDS as readonly string[]).includes(slug)) {
      throw notFound();
    }
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  if (!(ALL_CATEGORY_IDS as readonly string[]).includes(slug)) return null;
  return <CategoryDetailSection categoryId={slug as CategoryId} />;
}
