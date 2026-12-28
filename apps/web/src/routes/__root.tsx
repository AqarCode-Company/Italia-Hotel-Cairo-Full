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
import { domAnimation, LazyMotion } from "framer-motion";
import { I18nextProvider, useTranslation } from "react-i18next";

import appCss from "../styles.css?url";
import i18n, { getT } from "@/i18n";
import { getDirection, getFontPreloadsForLocale } from "@/i18n/config";
import { resolveInitialLocale, resolveLocaleFromMatch } from "@/i18n/initial-locale";
import { hotel } from "@/data/hotel";
import { THEME_COLOR } from "@/lib/theme-color";
import { HotelSiteProvider } from "@/features/hotel-site/site-context";
import { useHotelSite } from "@/features/hotel-site/site-context-hooks";
import { AuthSessionProvider } from "@/features/auth/session-provider";
import { NotificationsProvider } from "@/features/notifications/notifications-provider";
import { FloatingNavigation } from "@/features/hotel-site/layout/floating-nav";
import { FloatingActions } from "@/features/hotel-site/layout/floating-actions";
import { SiteFooter } from "@/features/hotel-site/layout/site-footer";
import { SiteHeader } from "@/features/hotel-site/header/site-header";
import { NotFoundView } from "@/features/hotel-site/components/not-found-view";
import { CookieConsentBanner } from "@/features/hotel-site/components/cookie-consent";
import { ScrollProgress } from "@/features/hotel-site/components/scroll-progress";
import { SectionDivider } from "@/features/hotel-site/components/section-divider";
import { findPublishedRoom } from "@/features/hotel-site/page-head";
import { getPageSeo } from "@/features/hotel-site/seo";
import { siteRouteForPath } from "@/features/hotel-site/site-routes";
import { getSessionUser, type SessionUser } from "@/lib/auth/session";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHotelJsonLd,
  buildRoomJsonLd,
} from "@/lib/structured-data";

const themeInitScript = `try{var t=localStorage.getItem('italia-theme');var d=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';var c=d?'#04130F':'#FCF8F0';var m=document.head.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].removeAttribute('media');m[i].content=c;}}catch(e){}`;

// Runs in <head> before any body content is painted. The server only knows the
// ?lang query and the italia-locale cookie. When a visitor has a saved language
// (cookie or localStorage) that the server did not render, reload once with an
// explicit ?lang so the first paint is already in the right language.
const localeInitScript = `try{var u=new URL(window.location.href);var q=u.searchParams.get('lang');if(q!=='ar'&&q!=='en'){var c=document.cookie.match(/(?:^|;\\s*)italia-locale=(ar|en)(?:;|$)/);var s=c?c[1]:localStorage.getItem('italia-locale');if(s==='ar'||s==='en'){document.cookie='italia-locale='+s+'; Path=/; Max-Age=31536000; SameSite=Lax';if(s!==document.documentElement.lang){u.searchParams.set('lang',s);window.location.replace(u.toString());}}}}catch(e){}`;

function NotFoundComponent() {
  return <NotFoundView />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const { t } = useTranslation("notfound", { lng: resolveInitialLocale() });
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

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
  user: SessionUser | null;
}>()({
  beforeLoad: async () => ({ user: await getSessionUser() }),
  head: (ctx) => {
    const match = ctx.match as unknown as {
      search?: { lang?: unknown };
      searchStr?: string;
    };
    const locale = resolveLocaleFromMatch(match);
    const meta = getT(locale, "meta");
    const fontPreloads = getFontPreloadsForLocale(locale);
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
        ...fontPreloads.map((href) => ({
          rel: "preload",
          as: "font",
          type: "font/woff2",
          crossOrigin: "anonymous" as const,
          href,
        })),
        { rel: "icon", href: "/images/logo-crest.webp", type: "image/webp" },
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
  // Match the inline localeInitScript and i18n initial language so the first
  // paint and hydration always use the same language (no flash/hydration mismatch).
  const locale = resolveInitialLocale(searchStr);
  return (
    // The theme script sets data-theme before React starts, so that attribute may differ.
    <html lang={locale} dir={getDirection(locale)} suppressHydrationWarning>
      <head>
        {/* `head()` de-duplicates meta entries by name, so the two media
            defaults live here; the theme script then syncs both. */}
        <meta
          name="theme-color"
          content={THEME_COLOR.light}
          media="(prefers-color-scheme: light)"
        />
        <meta name="theme-color" content={THEME_COLOR.dark} media="(prefers-color-scheme: dark)" />
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeInitScript }} />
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
  const { queryClient, user } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <LazyMotion features={domAnimation} strict>
        <I18nextProvider i18n={i18n}>
          <AuthSessionProvider initialUser={user}>
            <NotificationsProvider>
              <HotelSiteProvider>
                <>
                  <div className="min-h-dvh overflow-x-clip bg-background text-foreground">
                    <ScrollProgress />
                    <HotelDocument />
                    <SiteHeader />
                    <main id="main-content">
                      <Outlet />
                    </main>
                    <div className="relative z-10 -mt-12 text-background">
                      <SectionDivider />
                    </div>
                    <SiteFooter />
                    <FloatingNavigation />
                  </div>
                  <FloatingActions />
                  <CookieConsentBanner />
                  <SiteToaster />
                </>
              </HotelSiteProvider>
            </NotificationsProvider>
          </AuthSessionProvider>
        </I18nextProvider>
      </LazyMotion>
    </QueryClientProvider>
  );
}
