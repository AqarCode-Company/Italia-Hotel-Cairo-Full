import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuthSession } from "@/features/auth/session-hooks";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { mergeNotification, toNotificationRow, type NotificationRow } from "@/lib/notifications";
import {
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications-data";
import { NotificationsContext, type NotificationsValue } from "./notifications-context";

/**
 * One provider for the bell and the notifications tab. It seeds from the
 * server functions and subscribes to Realtime for the signed-in guest.
 * Realtime is best-effort: if the socket never connects, the bell and the tab
 * still work from the server functions, so the UI is never blocked on it.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthSession();
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setItems([]);
      setUnread(0);
      setFailed(false);
      return;
    }
    const result = await loadNotifications();
    if (result.failed) {
      setFailed(true);
      return;
    }
    setItems(result.items);
    setUnread(result.unread);
    setFailed(false);
  }, [user]);

  // Seed on mount and whenever the account changes.
  useEffect(() => {
    if (!user) {
      setItems([]);
      setUnread(0);
      setFailed(false);
      return;
    }
    let active = true;
    setLoading(true);
    void refresh().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refresh, user]);

  // Realtime: one channel per guest, removed on sign-out and unmount.
  useEffect(() => {
    if (!user) return;
    const client = getAuthBrowserClient();
    if (!client) return;
    const channel = client
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType !== "INSERT") return;
          const row = toNotificationRow(payload.new);
          if (!row) return;
          setItems((current) => mergeNotification(current, row));
          if (row.read_at === null) setUnread((current) => current + 1);
        },
      )
      .subscribe((status) => {
        // Refetch on every SUBSCRIBED, including a reconnect, so a dropped
        // socket cannot leave a gap.
        if (status === "SUBSCRIBED") void refresh();
      });
    return () => {
      void client.removeChannel(channel);
    };
  }, [refresh, user]);

  const markRead = useCallback(
    async (id: string) => {
      const target = items.find((item) => item.id === id);
      const wasUnread = target?.read_at === null;
      setItems((current) =>
        current.map((item) =>
          item.id === id && item.read_at === null
            ? { ...item, read_at: new Date().toISOString() }
            : item,
        ),
      );
      if (wasUnread) setUnread((current) => Math.max(0, current - 1));
      const result = await markNotificationRead({ data: { id } });
      if (result.ok) {
        setUnread(result.unread);
      } else if (wasUnread) {
        setUnread((current) => current + 1);
      }
    },
    [items],
  );

  const markAllRead = useCallback(async () => {
    const previousItems = items;
    const previousUnread = unread;
    setItems((current) =>
      current.map((item) =>
        item.read_at === null ? { ...item, read_at: new Date().toISOString() } : item,
      ),
    );
    setUnread(0);
    const result = await markAllNotificationsRead();
    if (result.ok) {
      setUnread(result.unread);
    } else {
      setItems(previousItems);
      setUnread(previousUnread);
    }
  }, [items, unread]);

  const value = useMemo<NotificationsValue>(
    () => ({ items, unread, loading, failed, markRead, markAllRead, refresh }),
    [failed, items, loading, markAllRead, markRead, refresh, unread],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
