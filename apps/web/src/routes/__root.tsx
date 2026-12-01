import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";

import appCss from "../styles.css?url";
import i18n, { getT } from "@/i18n";
import { defaultLocale, getDirection, isLocale, localeFromSearch } from "@/i18n/config";
import { hotel } from "@/data/hotel";
import { HotelSiteProvider, useHotelSite } from "@/features/hotel-site/site-context";
import { FloatingNavigation } from "@/features/hotel-site/layout/floating-nav";
import { FloatingActions } from "@/features/hotel-site/layout/floating-actions";
import { SiteFooter } from "@/features/hotel-site/layout/site-footer";
import { SiteHeader } from "@/features/hotel-site/header/site-header";
import { findPublishedRoom } from "@/features/hotel-site/page-head";
import { getPageSeo } from "@/features/hotel-site/seo";
import { siteRouteForPath } from "@/features/hotel-site/site-routes";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHotelJsonLd,
  buildRoomJsonLd,
} from "@/lib/structured-data";

const themeInitScript = `try{var t=localStorage.getItem('italia-theme');var d=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}`;

function NotFoundComponent() {
  const { t } = useTranslation("notfound");
  return (
    <div className="flex min-h-[60dvh] items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("body")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild size="lg" className="min-h-11 rounded-full px-5 py-2.5">
            <Link to="/">{t("home")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-11 rounded-full px-5 py-2.5">
            <Link to="/rooms">{t("rooms")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="min-h-11 rounded-full px-5 py-2.5">
            <Link to="/contact">{t("contact")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const { t } = useTranslation("notfound");
  const router = useRouter();
  return (
    <div className="flex min-h-[60dvh] items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("error.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("error.body")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="min-h-11 rounded-full px-5 py-2.5"
          >
            {t("error.retry")}
          </Button>
          <Button asChild variant="outline" className="min-h-11 rounded-full px-5 py-2.5">
            <Link to="/">{t("error.home")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: (ctx) => {
    const match = ctx.match as unknown as {
      search?: { lang?: unknown };
      searchStr?: string;
    };
    const locale = isLocale(match.search?.lang)
      ? match.search.lang
      : localeFromSearch(match.searchStr);
    const meta = getT(locale, "meta");
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: meta("site.title") },
        { name: "description", content: meta("site.description") },
        { name: "author", content: hotel.name },
        { property: "og:title", content: meta("site.title") },
        { property: "og:description", content: meta("site.description") },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Montserrat:wght@300;400;500;600;700&family=Tajawal:wght@300;400;500;700&display=swap",
        },
        { rel: "icon", href: "/images/logo-crest.jpg", type: "image/jpeg" },
        { rel: "canonical", href: "/" },
        { rel: "alternate", hrefLang: "ar", href: "/?lang=ar" },
        { rel: "alternate", hrefLang: "en", href: "/?lang=en" },
        { rel: "alternate", hrefLang: "x-default", href: "/?lang=ar" },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const locale = localeFromSearch(searchStr);
  return (
    <html lang={locale} dir={getDirection(locale)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let node = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.append(node);
  }
  node.content = content;
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]`;
  let node = document.head.querySelector<HTMLLinkElement>(selector);
  if (!node) {
    node = document.createElement("link");
    node.rel = rel;
    if (hreflang) node.hreflang = hreflang;
    document.head.append(node);
  }
  node.href = href;
}

function setRobots(noindex: boolean) {
  const node = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!noindex) {
    node?.remove();
    return;
  }
  const target = node ?? document.createElement("meta");
  if (!node) {
    target.name = "robots";
    document.head.append(target);
  }
  target.content = "noindex, nofollow";
}

function jsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function HotelDocument() {
  const { locale } = useHotelSite();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const seo = getPageSeo(pathname, locale);
  const page = siteRouteForPath(pathname)?.id ?? "home";
  const roomSlug = pathname.startsWith("/rooms/") ? pathname.slice("/rooms/".length) : null;
  const room = roomSlug ? findPublishedRoom(roomSlug) : undefined;

  useEffect(() => {
    setMeta("name", "description", seo.description);
    setMeta("property", "og:title", seo.title);
    setMeta("property", "og:description", seo.description);
    setMeta("name", "twitter:title", seo.title);
    setMeta("name", "twitter:description", seo.description);
    document.title = seo.title;
    const canonical = new URL(seo.canonicalPath, window.location.origin).toString();
    setLink("canonical", canonical);
    setLink("alternate", `${canonical}?lang=ar`, "ar");
    setLink("alternate", `${canonical}?lang=en`, "en");
    setLink("alternate", `${canonical}?lang=ar`, "x-default");
    setRobots(seo.noindex);
  }, [seo.canonicalPath, seo.description, seo.noindex, seo.title]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(buildHotelJsonLd(locale)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(buildBreadcrumbJsonLd(locale, pathname, origin)),
        }}
      />
      {room && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(buildRoomJsonLd(room, locale, origin)) }}
        />
      )}
      {page === "faq" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(buildFaqJsonLd(locale)) }}
        />
      )}
    </>
  );
}

function SiteToaster() {
  const { resolvedTheme, locale } = useHotelSite();
  return <Toaster theme={resolvedTheme} dir={getDirection(locale)} position="bottom-center" />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <HotelSiteProvider>
          <>
            <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
              <HotelDocument />
              <SiteHeader />
              <main id="main-content">
                <Outlet />
              </main>
              <SiteFooter />
              <FloatingNavigation />
            </div>
            <FloatingActions />
            <SiteToaster />
          </>
        </HotelSiteProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}
