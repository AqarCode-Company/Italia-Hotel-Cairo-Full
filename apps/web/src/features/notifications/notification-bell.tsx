import { useState, type KeyboardEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuthSession } from "@/features/auth/session-hooks";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { getDirection } from "@/i18n/config";
import {
  badgeCount,
  formatNotificationTime,
  notificationTarget,
  notificationText,
  type NotificationRow,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";
import { useNotifications } from "./notifications-context";

function toneClass(overHero: boolean) {
  return overHero
    ? "border-white/20 bg-white/10 text-white/85 hover:bg-white/20 hover:text-white"
    : "border-border bg-foreground/5 text-foreground/80 hover:bg-foreground/10 hover:text-foreground";
}

function NotificationRowLink({
  item,
  onRead,
}: {
  item: NotificationRow;
  onRead: (id: string) => void;
}) {
  const { t, locale } = useSiteCopy("account");
  const target = notificationTarget(item.kind, item.data);
  const unread = item.read_at === null;
  const className = cn(
    "flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
    unread && "font-semibold",
  );
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          unread ? "bg-brand-gold" : "bg-transparent",
        )}
      />
      <span className="grid min-w-0 gap-0.5">
        <span className="text-sm leading-5 text-foreground">
          {notificationText(item.kind, item.data, t)}
        </span>
        <span className="text-xs font-normal text-muted-foreground">
          {formatNotificationTime(item.created_at, locale)}
          {unread ? <span className="sr-only"> · {t("notifications.unread")}</span> : null}
        </span>
      </span>
    </>
  );
  const onClick = () => {
    if (unread) onRead(item.id);
  };
  return target.to === "/account/bookings/$reference" ? (
    <Link
      to="/account/bookings/$reference"
      params={target.params}
      onClick={onClick}
      className={className}
    >
      {content}
    </Link>
  ) : (
    <Link to="/account" search={target.search} onClick={onClick} className={className}>
      {content}
    </Link>
  );
}

export function NotificationBell({
  overHero = false,
  className = "",
}: {
  overHero?: boolean;
  className?: string;
}) {
  const { user } = useAuthSession();
  const { items, unread, markRead, markAllRead } = useNotifications();
  const { t, locale } = useSiteCopy("account");
  const [marking, setMarking] = useState(false);
  const direction = getDirection(locale);
  const badge = badgeCount(unread);
  const label =
    unread > 0 ? t("notifications.badgeLabel", { count: unread }) : t("notifications.heading");
  const newest = items.slice(0, 5);

  if (!user) return null;

  const onMarkAll = async () => {
    setMarking(true);
    try {
      await markAllRead();
    } catch {
      // The provider already restores state on failure; this only protects
      // the pending indicator from an unexpected rejection.
    } finally {
      setMarking(false);
    }
  };

  const trapFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const nodes = event.currentTarget.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (nodes.length === 0) return;
    const first = nodes[0]!;
    const last = nodes[nodes.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={label}
          aria-haspopup="dialog"
          className={cn(
            "relative size-10 shrink-0 rounded-full transition-all duration-300",
            toneClass(overHero),
            className,
          )}
        >
          <Bell aria-hidden="true" />
          {badge ? (
            <span
              aria-hidden="true"
              className="absolute end-0 top-0 grid min-w-4 place-items-center rounded-full bg-brand-gold px-1 text-[0.625rem] font-bold leading-4 text-primary-foreground"
            >
              {badge}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align={direction === "rtl" ? "start" : "end"}
        className="w-[min(22rem,calc(100vw-2rem))] p-0"
        onKeyDown={trapFocus}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <p className="text-sm font-semibold text-foreground">{t("notifications.heading")}</p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 rounded-full px-3 text-xs"
            disabled={unread === 0 || marking}
            onClick={() => void onMarkAll()}
          >
            {marking ? t("notifications.marking") : t("notifications.markAll")}
          </Button>
        </div>
        {newest.length === 0 ? (
          <p className="px-3 py-4 text-sm leading-6 text-muted-foreground">
            {t("notifications.empty")}
          </p>
        ) : (
          <ul className="max-h-80 overflow-y-auto p-1.5">
            {newest.map((item) => (
              <li key={item.id}>
                <NotificationRowLink item={item} onRead={(id) => void markRead(id)} />
              </li>
            ))}
          </ul>
        )}
        <div className="border-t border-border p-1.5">
          <Link
            to="/account"
            search={{ tab: "notifications" }}
            className="flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-semibold text-primary transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("notifications.viewAll")}
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
