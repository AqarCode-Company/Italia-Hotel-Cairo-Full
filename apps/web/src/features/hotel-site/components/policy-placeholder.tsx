import { useSiteCopy } from "../site-context-hooks";

/** Marks a value the hotel owner still has to confirm. */
export function PolicyPlaceholder() {
  const { t } = useSiteCopy("policies");
  return (
    <span
      data-policy-placeholder
      className="inline-flex items-center rounded-md border border-dashed border-brand-gold/80 bg-brand-gold/10 px-2 py-0.5 text-sm font-medium text-foreground"
    >
      {t("chrome.placeholder")}
    </span>
  );
}
