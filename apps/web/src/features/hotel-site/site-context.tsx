import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import type { Locale } from "@/i18n/config";
import i18n from "@/i18n";
import {
  LOCALE_STORAGE_KEY,
  defaultLocale,
  explicitLocaleFromSearch,
  getDirection,
  isLocale,
  readLocaleCookie,
  writeLocaleCookie,
} from "@/i18n/config";
import { resolveInitialLocale } from "@/i18n/initial-locale";
import { applyThemeColor } from "@/lib/theme-color";
import { HotelSiteContext, type ResolvedTheme, type ThemeChoice } from "./site-context-hooks";

export function HotelSiteProvider({ children }: { children: ReactNode }) {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // Resolve the locale before the first paint so i18next and the HTML
  // `lang`/`dir` attributes match from the start (no ar→en flash). The server
  // reads the locale cookie so it renders the same language as the client.
  const [locale, setLocaleState] = useState<Locale>(() => resolveInitialLocale(searchStr));
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  useEffect(() => {
    const queryLocale = explicitLocaleFromSearch(window.location.search);
    const savedLocale = readLocaleCookie() ?? window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (queryLocale) {
      setLocaleState(queryLocale);
    } else if (isLocale(savedLocale)) {
      setLocaleState(savedLocale);
    }
    // Keep the cookie in sync so the next server render uses the same locale.
    writeLocaleCookie(queryLocale ?? (isLocale(savedLocale) ? savedLocale : defaultLocale));
    const savedTheme = window.localStorage.getItem("italia-theme");
    if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
      setThemeState(savedTheme);
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystemTheme = (event: MediaQueryListEvent | MediaQueryList) =>
      setSystemPrefersDark(event.matches);
    syncSystemTheme(media);
    media.addEventListener("change", syncSystemTheme);
    return () => media.removeEventListener("change", syncSystemTheme);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getDirection(locale);
    void i18n.changeLanguage(locale);
  }, [locale]);

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? (systemPrefersDark ? "dark" : "light") : theme;

  useEffect(() => {
    // Re-apply after route changes in case the head manager restores the
    // server-rendered media defaults.
    applyThemeColor(resolvedTheme);
  }, [pathname, resolvedTheme]);

  useEffect(() => {
    // Always reflect the resolved palette so Tailwind's dark variant and CSS
    // tokens match the toggle, including when the visitor chose "system".
    document.documentElement.dataset["theme"] = resolvedTheme;
    applyThemeColor(resolvedTheme);
    window.localStorage.setItem("italia-theme", theme);
  }, [resolvedTheme, theme]);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    writeLocaleCookie(nextLocale);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", nextLocale);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  };

  const toggleTheme = useCallback(
    (target: HTMLElement) => {
      const nextTheme: ResolvedTheme = resolvedTheme === "light" ? "dark" : "light";
      const bounds = target.getBoundingClientRect();
      document.documentElement.style.setProperty(
        "--theme-x",
        `${bounds.left + bounds.width / 2}px`,
      );
      document.documentElement.style.setProperty(
        "--theme-y",
        `${bounds.top + bounds.height / 2}px`,
      );
      const commit = () => {
        setThemeState(nextTheme);
        window.localStorage.setItem("italia-theme", nextTheme);
      };
      const viewDocument = document as Document & {
        startViewTransition?: (callback: () => void) => unknown;
      };
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (viewDocument.startViewTransition && !reduceMotion) {
        viewDocument.startViewTransition(commit);
      } else {
        document.documentElement.classList.add("theme-switching");
        commit();
        window.setTimeout(() => document.documentElement.classList.remove("theme-switching"), 320);
      }
    },
    [resolvedTheme],
  );

  const value = useMemo(
    () => ({ locale, setLocale, theme, resolvedTheme, toggleTheme, selectedRoom, setSelectedRoom }),
    [locale, theme, resolvedTheme, selectedRoom, toggleTheme],
  );

  return <HotelSiteContext.Provider value={value}>{children}</HotelSiteContext.Provider>;
}
