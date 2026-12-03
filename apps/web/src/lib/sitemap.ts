import { policyMode, policyPages, type PolicyMode } from "@/data/policies";
import { siteRoutes } from "@/features/hotel-site/site-routes";
import { getPublishedPolicies } from "@/lib/published";
import { ALL_CATEGORY_IDS } from "@/data/room-categories";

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

export function buildSitemap(origin: string, mode: PolicyMode = policyMode): string {
  const today = new Date().toISOString().slice(0, 10);
  const allPolicyPaths = new Set(policyPages.map((page) => page.path));
  const indexablePolicyPaths = new Set(
    getPublishedPolicies(mode)
      .filter((page) => page.indexable)
      .map((page) => page.path),
  );
  const paths = [
    ...siteRoutes
      .filter((route) => !allPolicyPaths.has(route.path) || indexablePolicyPaths.has(route.path))
      .map((route) => route.path),
    ...ALL_CATEGORY_IDS.map((cat) => `/rooms/${cat}`),
  ];

  const urls = [...new Set(paths)]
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
