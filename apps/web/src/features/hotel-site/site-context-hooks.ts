import { createContext, useContext } from "react";
import { useTranslation } from "react-i18next";
import type { Locale, Namespace } from "@/i18n/config";

export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export interface HotelSiteContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: ThemeChoice;
  resolvedTheme: ResolvedTheme;
  toggleTheme: (target: HTMLElement) => void;
  selectedRoom: string | null;
  setSelectedRoom: (roomId: string | null) => void;
}

export const HotelSiteContext = createContext<HotelSiteContextValue | null>(null);

export function useHotelSite(): HotelSiteContextValue {
  const value = useContext(HotelSiteContext);
  if (!value) throw new Error("Hotel site context is unavailable.");
  return value;
}

export function useSiteCopy<N extends Namespace>(namespace: N) {
  const { locale } = useHotelSite();
  // Pass `lng` explicitly: the i18next singleton is initialized once, so on the
  // server it cannot follow the request locale on its own.
  const { t } = useTranslation(namespace, { lng: locale });
  return { t, locale };
}
