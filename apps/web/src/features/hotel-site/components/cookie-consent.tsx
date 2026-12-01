import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Cookie, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context";

const COOKIE_CONSENT_KEY = "italia-cookie-consent";
const OPEN_COOKIE_CONSENT_EVENT = "italia:open-cookie-consent";

interface CookiePreferences {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

function readStoredConsent(): CookiePreferences | null {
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

function writeStoredConsent(preferences: boolean, analytics: boolean): CookiePreferences {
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

interface ConsentToggleProps {
  id: string;
  checked: boolean;
  onToggle: () => void;
  title: string;
  description: string;
}

function ConsentToggle({ id, checked, onToggle, title, description }: ConsentToggleProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold text-foreground">
          {title}
        </label>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={cn(
          "relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          checked
            ? "border-brand-gold bg-brand-gold"
            : "border-border bg-background hover:border-foreground/30",
        )}
      >
        <span
          className={cn(
            "pointer-events-none block size-4.5 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0.5 rtl:-translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function CookieConsentBanner() {
  const { t } = useSiteCopy("common");
  const reduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [preferencesEnabled, setPreferencesEnabled] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    if (stored) {
      setHasSaved(true);
      setPreferencesEnabled(stored.preferences);
      setAnalyticsEnabled(stored.analytics);
    } else {
      const timer = window.setTimeout(() => setOpen(true), 600);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      const stored = readStoredConsent();
      if (stored) {
        setHasSaved(true);
        setPreferencesEnabled(stored.preferences);
        setAnalyticsEnabled(stored.analytics);
      }
      setCustomizing(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_CONSENT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_CONSENT_EVENT, handleOpen);
  }, []);

  const saveAndClose = (preferences: boolean, analytics: boolean) => {
    writeStoredConsent(preferences, analytics);
    setPreferencesEnabled(preferences);
    setAnalyticsEnabled(analytics);
    setHasSaved(true);
    setCustomizing(false);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <m.aside
          role="dialog"
          aria-modal="false"
          aria-label={t("cookies.title")}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-3 z-50 mx-auto w-[min(calc(100%-1.5rem),38rem)] sm:bottom-5"
        >
          <div className="rounded-2xl border border-border/90 bg-card/95 p-4 shadow-lift backdrop-blur-xl sm:p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand-gold/30 bg-brand-gold/10 text-brand-gold">
                <Cookie className="size-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-foreground sm:text-base">
                    {t("cookies.title")}
                  </h2>
                  {hasSaved && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomizing(false);
                        setOpen(false);
                      }}
                      aria-label={t("cookies.back")}
                      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
                  {t("cookies.description")}{" "}
                  <Link
                    to="/cookies"
                    className="inline-flex min-h-6 items-center font-medium text-foreground underline underline-offset-4 transition-colors hover:text-brand-gold"
                  >
                    {t("cookies.policyLink")}
                  </Link>
                </p>
              </div>
            </div>

            {customizing && (
              <div className="mt-4 space-y-2.5 border-t border-border/70 pt-4">
                <div className="flex items-start justify-between gap-4 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {t("cookies.categories.essential.title")}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                      {t("cookies.categories.essential.description")}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-2.5 py-1 text-xs font-semibold text-brand-gold">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    {t("cookies.alwaysOn")}
                  </span>
                </div>

                <ConsentToggle
                  id="cookie-preferences"
                  checked={preferencesEnabled}
                  onToggle={() => setPreferencesEnabled((prev) => !prev)}
                  title={t("cookies.categories.preferences.title")}
                  description={t("cookies.categories.preferences.description")}
                />

                <ConsentToggle
                  id="cookie-analytics"
                  checked={analyticsEnabled}
                  onToggle={() => setAnalyticsEnabled((prev) => !prev)}
                  title={t("cookies.categories.analytics.title")}
                  description={t("cookies.categories.analytics.description")}
                />
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              {!customizing ? (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCustomizing(true)}
                    className="me-auto rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                    {t("cookies.customize")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => saveAndClose(false, false)}
                    className="rounded-full px-4 text-xs"
                  >
                    {t("cookies.essentialOnly")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => saveAndClose(true, true)}
                    className="rounded-full px-4 text-xs shadow-gold"
                  >
                    {t("cookies.acceptAll")}
                  </Button>
                </>
              ) : (
                <>
                  {!hasSaved && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setCustomizing(false)}
                      className="me-auto rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                    >
                      {t("cookies.back")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => saveAndClose(preferencesEnabled, analyticsEnabled)}
                    className="rounded-full px-4 text-xs"
                  >
                    {t("cookies.save")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => saveAndClose(true, true)}
                    className="rounded-full px-4 text-xs shadow-gold"
                  >
                    {t("cookies.acceptAll")}
                  </Button>
                </>
              )}
            </div>
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
}
