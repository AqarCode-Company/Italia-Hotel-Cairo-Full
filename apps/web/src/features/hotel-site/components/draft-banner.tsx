import { useSiteCopy } from "../site-context-hooks";

/** Shown on policy pages while the site is in demo mode. */
export function DraftBanner() {
  const { t } = useSiteCopy("policies");
  return (
    <div
      role="note"
      className="sticky top-header z-20 border-b border-dashed border-brand-gold/70 bg-brand-gold/10 px-4 py-2.5 text-center text-sm font-medium text-foreground backdrop-blur"
    >
      {t("chrome.draftBanner")}
    </div>
  );
}
