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
  const { t } = useTranslation(namespace);
  return { t, locale };
}
