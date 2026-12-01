const COOKIE_CONSENT_KEY = "italia-cookie-consent";
export const OPEN_COOKIE_CONSENT_EVENT = "italia:open-cookie-consent";

export interface CookiePreferences {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export function readStoredConsent(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.preferences !== "boolean" || typeof parsed.analytics !== "boolean") {
      return null;
    }
    return {
      necessary: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function writeStoredConsent(preferences: boolean, analytics: boolean): CookiePreferences {
  const value: CookiePreferences = {
    necessary: true,
    preferences,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
  return value;
}

export function openCookieConsentModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_CONSENT_EVENT));
  }
}
