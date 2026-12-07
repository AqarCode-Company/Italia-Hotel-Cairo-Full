import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useNotifications } from "@/features/notifications/notifications-context";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import {
  formatNotificationTime,
  notificationText,
  NOTIFICATION_LIST_LIMIT,
} from "@/lib/notifications";

export function NotificationsPanel() {
  const { t, locale } = useSiteCopy("account");
  const { items, unread, loading, failed, markRead, markAllRead, refresh } = useNotifications();

  return (
    <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("notifications.heading")}
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-11 rounded-full px-4"
          disabled={unread === 0}
          onClick={() => void markAllRead()}
        >
          {t("notifications.markAll")}
        </Button>
      </div>

      {loading && items.length === 0 ? (
        <div className="grid gap-2" aria-busy="true">
          <p className="sr-only">{t("notifications.loading")}</p>
          <div className="h-16 animate-pulse rounded-xl bg-muted/60" aria-hidden="true" />
          <div className="h-16 animate-pulse rounded-xl bg-muted/60" aria-hidden="true" />
        </div>
      ) : failed && items.length === 0 ? (
        <div className="grid gap-3">
          <p role="alert" className="text-sm text-destructive">
            {t("notifications.error")}
          </p>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-fit rounded-full px-5"
            onClick={() => void refresh()}
          >
            {t("notifications.retry")}
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="grid gap-3">
          <p className="text-sm leading-6 text-muted-foreground">{t("notifications.empty")}</p>
          <Button asChild variant="outline" className="min-h-11 w-fit rounded-full px-5">
            <Link to="/booking">{t("bookings.emptyCta")}</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-2">
          {items.slice(0, NOTIFICATION_LIST_LIMIT).map((item) => {
            const unreadRow = item.read_at === null;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/70 p-3"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={
                      unreadRow
                        ? "mt-1.5 size-2 shrink-0 rounded-full bg-brand-gold"
                        : "mt-1.5 size-2 shrink-0 rounded-full bg-transparent"
                    }
                  />
                  <div className="grid gap-0.5">
                    <p
                      className={
                        unreadRow
                          ? "text-sm font-semibold leading-6 text-foreground"
                          : "text-sm leading-6 text-foreground"
                      }
                    >
                      {notificationText(item.kind, item.data, t)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNotificationTime(item.created_at, locale)}
                      {unreadRow ? (
                        <span className="sr-only"> · {t("notifications.unread")}</span>
                      ) : null}
                    </p>
                  </div>
                </div>
                {unreadRow ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="min-h-11 rounded-full px-3 text-xs"
                    onClick={() => void markRead(item.id)}
                  >
                    {t("notifications.markRead")}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
