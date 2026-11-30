import { createFileRoute } from "@tanstack/react-router";
import { getPublishedRooms } from "@/lib/published";
import { siteRoutes } from "@/features/hotel-site/site-routes";

const escapeXml = (value: string) =>
  value.replace(
    /[<>&"']/g,
    (char) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[char] ?? char,
  );

function buildSitemap(origin: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const paths = [
    ...siteRoutes.map((route) => route.path),
    ...getPublishedRooms().map((room) => `/rooms/${room.id}`),
  ];

  const urls = paths
    .map((path) => {
      const loc = `${origin}${path}`;
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="ar" href="${escapeXml(`${loc}?lang=ar`)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${loc}?lang=en`)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${loc}?lang=ar`)}" />
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;
}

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
