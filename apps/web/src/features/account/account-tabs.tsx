import { getDirection } from "@/i18n/config";
import { ACCOUNT_TABS, type AccountTab } from "@/lib/account-profile";
import { handleAccountTabKey } from "./tab-keyboard";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { cn } from "@/lib/utils";

export function AccountTabStrip({
  selected,
  onSelect,
}: {
  selected: AccountTab;
  onSelect: (tab: AccountTab) => void;
}) {
  const { t, locale } = useSiteCopy("account");
  const direction = getDirection(locale);

  return (
    <div className="overflow-hidden rounded-full border border-border bg-muted/60 p-1">
      <div
        role="tablist"
        aria-label={t("tabs.label")}
        onKeyDown={(event) => handleAccountTabKey(event, selected, direction, onSelect)}
        className="flex flex-nowrap gap-1 overflow-x-auto rounded-full [scrollbar-width:none]"
      >
        {ACCOUNT_TABS.map((tab) => (
          <button
            key={tab}
            id={`account-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={selected === tab}
            aria-controls={`account-panel-${tab}`}
            tabIndex={selected === tab ? 0 : -1}
            onClick={() => onSelect(tab)}
            className={cn(
              "min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              selected === tab
                ? "bg-card text-foreground shadow-soft"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(`tabs.${tab}` as `tabs.${AccountTab}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
