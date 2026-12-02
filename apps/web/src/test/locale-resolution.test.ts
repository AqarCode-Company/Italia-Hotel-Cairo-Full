import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  LOCALE_STORAGE_KEY,
  explicitLocaleFromSearch,
  getInitialLocale,
  localeFromSearch,
  parseLocaleCookie,
  readLocaleCookie,
  writeLocaleCookie,
} from "@/i18n/config";

function clearLocaleCookie() {
  document.cookie = "italia-locale=; Max-Age=0; Path=/";
}

beforeEach(() => {
  window.localStorage.clear();
  clearLocaleCookie();
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  window.localStorage.clear();
  clearLocaleCookie();
});

describe("locale resolution", () => {
  it("only treats an explicit lang query as an override", () => {
    expect(explicitLocaleFromSearch("?lang=en")).toBe("en");
    expect(explicitLocaleFromSearch("?lang=ar")).toBe("ar");
    expect(explicitLocaleFromSearch("?lang=fr")).toBeNull();
    expect(explicitLocaleFromSearch("")).toBeNull();
    expect(explicitLocaleFromSearch(undefined)).toBeNull();
  });

  it("falls back to the default locale", () => {
    expect(localeFromSearch("")).toBe("ar");
    expect(localeFromSearch("?lang=en")).toBe("en");
  });

  it("parses the locale cookie from a raw cookie header", () => {
    expect(parseLocaleCookie("italia-locale=en")).toBe("en");
    expect(parseLocaleCookie("other=1; italia-locale=ar; another=2")).toBe("ar");
    expect(parseLocaleCookie("italia-locale=fr")).toBeNull();
    expect(parseLocaleCookie("italia-locale")).toBeNull();
    expect(parseLocaleCookie("italia-locale=%")).toBeNull();
    expect(parseLocaleCookie(undefined)).toBeNull();
  });

  it("round-trips the locale cookie in the browser", () => {
    writeLocaleCookie("en");
    expect(readLocaleCookie()).toBe("en");
    writeLocaleCookie("ar");
    expect(readLocaleCookie()).toBe("ar");
  });

  it("reads the saved localStorage locale when no query or cookie exists", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    expect(getInitialLocale()).toBe("en");
  });

  it("prefers the query, then the cookie, then localStorage", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    writeLocaleCookie("ar");
    expect(getInitialLocale()).toBe("ar");

    window.history.replaceState({}, "", "/?lang=en");
    expect(getInitialLocale()).toBe("en");
  });
});
