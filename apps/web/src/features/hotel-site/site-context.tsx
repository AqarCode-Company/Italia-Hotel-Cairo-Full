import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { Locale } from "@/i18n/config";
import i18n from "@/i18n";
import { getDirection, isLocale, localeFromSearch } from "@/i18n/config";

export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface HotelSiteContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  toggleTheme: (target: HTMLElement) => void;
  selectedRoom: string | null;
  setSelectedRoom: (roomId: string | null) => void;
}

const HotelSiteContext = createContext<HotelSiteContextValue | null>(null);

export function HotelSiteProvider({ children }: { children: ReactNode }) {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const [locale, setLocaleState] = useState<Locale>(() => localeFromSearch(searchStr));
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  useEffect(() => {
    const queryLocale = new URLSearchParams(window.location.search).get("lang");
    const savedLocale = window.localStorage.getItem("italia-locale");
    if (isLocale(queryLocale)) {
      setLocaleState(queryLocale);
    } else if (isLocale(savedLocale)) {
      setLocaleState(savedLocale);
    }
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
    // Always reflect the resolved palette so Tailwind's dark variant and CSS
    // tokens match the toggle, including when the visitor chose "system".
    document.documentElement.dataset["theme"] = resolvedTheme;
    window.localStorage.setItem("italia-theme", theme);
  }, [resolvedTheme, theme]);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    window.localStorage.setItem("italia-locale", nextLocale);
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

export function useHotelSite(): HotelSiteContextValue {
  const value = useContext(HotelSiteContext);
  if (!value) throw new Error("Hotel site context is unavailable.");
  return value;
}

export function useSiteCopy<N extends import("@/i18n/config").Namespace>(namespace: N) {
  const { locale } = useHotelSite();
  const { t } = useTranslation(namespace);
  void locale;
  return { t, locale };
}
