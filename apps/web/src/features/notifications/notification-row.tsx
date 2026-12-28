import { Link } from "@tanstack/react-router";

import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import {
  formatNotificationTime,
  notificationTarget,
  notificationText,
  type NotificationRow,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";

/** One update, in the bell and on the account page. Opening it marks it as read. */
export function NotificationRowLink({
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
