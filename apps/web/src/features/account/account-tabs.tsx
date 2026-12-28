import type { KeyboardEvent } from "react";
import { Bell, CalendarDays, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";

import { useNotifications } from "@/features/notifications/notifications-context";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { getDirection } from "@/i18n/config";
import { ACCOUNT_TABS, accountTabForKey, type AccountTab } from "@/lib/account-profile";
import { badgeCount } from "@/lib/notifications";
import { selectedPill } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

const ICONS: Record<AccountTab, LucideIcon> = {
  bookings: CalendarDays,
  notifications: Bell,
  personal: UserRound,
  security: ShieldCheck,
};

/** Four equal tabs across a phone, a list beside the content on wide screens. */
export function AccountTabStrip({
  selected,
  onSelect,
}: {
  selected: AccountTab;
  onSelect: (tab: AccountTab) => void;
}) {
  const { t, locale } = useSiteCopy("account");
  const { unread } = useNotifications();
  const badge = badgeCount(unread);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const next = accountTabForKey(selected, event.key, getDirection(locale));
    if (!next) return;
    event.preventDefault();
    onSelect(next);
    document.getElementById(`account-tab-${next}`)?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={t("tabs.label")}
      onKeyDown={onKeyDown}
      className="grid grid-cols-4 gap-1 lg:grid-cols-1"
    >
      {ACCOUNT_TABS.map((tab) => {
        const Icon = ICONS[tab];
        return (
          <button
            key={tab}
            id={`account-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={selected === tab}
            aria-controls="account-panel"
            tabIndex={selected === tab ? 0 : -1}
            onClick={() => onSelect(tab)}
            className={cn(
              "relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm",
              selected === tab
                ? selectedPill
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span className="relative lg:static">
              <Icon className="size-5" aria-hidden="true" />
              {tab === "notifications" && badge ? (
                <span
                  aria-hidden="true"
                  className="absolute -end-2.5 -top-1.5 lg:end-4 lg:top-1/2 lg:-translate-y-1/2 grid min-w-4 place-items-center rounded-full bg-brand-gold px-1 text-xs font-bold leading-4 text-primary-foreground"
                >
                  {badge}
                </span>
              ) : null}
            </span>
            {t(`tabs.${tab}` as `tabs.${AccountTab}`)}
            {tab === "notifications" && badge ? (
              <span className="sr-only">{t("notifications.badgeLabel", { count: unread })}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
