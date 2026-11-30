import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
import { useEffect, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import i18n from "@/data/i18n";
import ar from "@/data/i18n/ar.json";
import en from "@/data/i18n/en.json";
import { hotel } from "@/data/hotel";
import { HotelSiteProvider, useHotelSite } from "@/features/hotel-site/site-context";
import { FloatingNavigation, SiteFooter, SiteHeader } from "@/features/hotel-site/sections";
import { hotelPaths, type HotelPageKey } from "@/features/hotel-site/page-head";
import { buildFaqJsonLd, buildHotelJsonLd } from "@/lib/hotel-content";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong on our end. You can try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            Try again
          </button>
          <Link to="/" className="inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: ar.meta.title },
      { name: "description", content: ar.meta.description },
      { name: "author", content: hotel.name },
      { property: "og:title", content: ar.meta.title },
      { property: "og:description", content: ar.meta.description },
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
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head><HeadContent /></head>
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

function HotelDocument() {
  const { locale } = useHotelSite();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pageEntry = Object.entries(hotelPaths).find(([, path]) => path === pathname);
  const page = (pageEntry?.[0] ?? "home") as HotelPageKey;

  useEffect(() => {
    const copy = locale === "ar" ? ar : en;
    const path = hotelPaths[page];
    const title = page === "home" ? copy.meta.title : `${copy.sections[page].title} | ${hotel.name}`;
    const description = page === "home" ? copy.meta.description : `${copy.sections[page].subtitle} ${copy.meta.description}`;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    const canonical = new URL(path, window.location.origin).toString();
    setLink("canonical", canonical);
    setLink("alternate", `${canonical}?lang=ar`, "ar");
    setLink("alternate", `${canonical}?lang=en`, "en");
    setLink("alternate", `${canonical}?lang=ar`, "x-default");
  }, [locale, page]);

  const hotelJsonLd = JSON.stringify(buildHotelJsonLd(locale)).replace(/</g, "\\u003c");
  const faqJsonLd = JSON.stringify(buildFaqJsonLd(locale)).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: hotelJsonLd }} />
      {page === "faq" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />}
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <HotelSiteProvider>
          <div className="min-h-screen overflow-x-clip bg-background text-foreground">
            <HotelDocument />
            <SiteHeader />
            <main><Outlet /></main>
            <SiteFooter />
            <FloatingNavigation />
          </div>
        </HotelSiteProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}
