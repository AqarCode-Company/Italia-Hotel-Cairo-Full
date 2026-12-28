import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationRowLink } from "@/features/notifications/notification-row";
import { useNotifications } from "@/features/notifications/notifications-context";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { NOTIFICATION_LIST_LIMIT } from "@/lib/notifications";
import { AccountCard } from "./account-card";

export function NotificationsPanel() {
  const { t } = useSiteCopy("account");
  const { items, unread, loading, failed, markRead, markAllRead, refresh } = useNotifications();

  if (items.length === 0 && !loading && !failed) {
    return (
      <AccountCard title={t("notifications.heading")} body={t("notifications.empty")}>
        <Button asChild variant="outline" className="w-fit">
          <Link to="/booking">{t("bookings.emptyCta")}</Link>
        </Button>
      </AccountCard>
    );
  }

  return (
    <AccountCard
      title={t("notifications.heading")}
      action={
        unread > 0 ? (
          <Button type="button" variant="outline" size="sm" onClick={() => void markAllRead()}>
            {t("notifications.markAll")}
          </Button>
        ) : null
      }
    >
      {items.length > 0 ? (
        <ul className="-mx-3 grid gap-1">
          {items.slice(0, NOTIFICATION_LIST_LIMIT).map((item) => (
            <li key={item.id}>
              <NotificationRowLink item={item} onRead={(id) => void markRead(id)} />
            </li>
          ))}
        </ul>
      ) : loading ? (
        <div className="grid gap-2" aria-busy="true">
          <p className="sr-only">{t("notifications.loading")}</p>
          <Skeleton className="h-14 rounded-xl" aria-hidden="true" />
          <Skeleton className="h-14 rounded-xl" aria-hidden="true" />
        </div>
      ) : (
        <div className="grid gap-4">
          <p role="alert" className="text-sm text-destructive">
            {t("notifications.error")}
          </p>
          <Button type="button" variant="outline" className="w-fit" onClick={() => void refresh()}>
            {t("notifications.retry")}
          </Button>
        </div>
      )}
    </AccountCard>
  );
}
