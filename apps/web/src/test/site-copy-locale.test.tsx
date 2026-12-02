import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import type { Locale } from "@/i18n/config";
import {
  HotelSiteContext,
  useSiteCopy,
  type HotelSiteContextValue,
} from "@/features/hotel-site/site-context-hooks";

function CopyProbe() {
  const { t } = useSiteCopy("hero");
  return <span>{t("slides.welcome.line1")}</span>;
}

function renderWithLocale(locale: Locale) {
  const value: HotelSiteContextValue = {
    locale,
    setLocale: () => {},
    theme: "system",
    resolvedTheme: "light",
    toggleTheme: () => {},
    selectedRoom: null,
    setSelectedRoom: () => {},
  };
  return render(
    <I18nextProvider i18n={i18n}>
      <HotelSiteContext.Provider value={value}>
        <CopyProbe />
      </HotelSiteContext.Provider>
    </I18nextProvider>,
  );
}

describe("useSiteCopy", () => {
  it("uses the context locale instead of the i18next singleton language", async () => {
    await i18n.changeLanguage("ar");
    renderWithLocale("en");
    expect(screen.getByText("Welcome to")).toBeInTheDocument();
  });

  it("renders Arabic copy when the context locale is Arabic", async () => {
    await i18n.changeLanguage("en");
    renderWithLocale("ar");
    expect(screen.getByText("أهلاً بيك في")).toBeInTheDocument();
  });
});
