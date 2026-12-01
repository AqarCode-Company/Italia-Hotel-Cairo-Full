import { createFileRoute } from "@tanstack/react-router";
import { buildSitemap } from "@/lib/sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(buildSitemap(new URL(request.url).origin), {
          headers: { "Content-Type": "application/xml; charset=utf-8" },
        }),
    },
  },
  component: () => null,
});
