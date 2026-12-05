import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useAuthSession } from "@/features/auth/session-hooks";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { mergeNotification, toNotificationRow, type NotificationRow } from "@/lib/notifications";
import {
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications-data";
import { NotificationsContext, type NotificationsValue } from "./notifications-context";

interface NotificationsState {
  /** The account this state belongs to; every async write is checked against it. */
  userId: string | null;
  items: NotificationRow[];
  unread: number;
  loading: boolean;
  failed: boolean;
}

function initialState(userId: string | null): NotificationsState {
  return { userId, items: [], unread: 0, loading: userId !== null, failed: false };
}

/**
 * One provider for the bell and the notifications tab. It seeds from the
 * server functions and subscribes to Realtime for the signed-in guest.
 * Realtime is best-effort: if the socket never connects, the bell and the tab
 * still work from the server functions, so the UI is never blocked on it.
 *
 * Every async operation captures the current generation and is discarded when
 * the account changed meanwhile, so a slow response from Guest A can never
 * overwrite Guest B's list, count, loading or error state.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthSession();
  const userId = user?.id ?? null;
  const [state, setState] = useState<NotificationsState>(() => initialState(userId));
  const generationRef = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Switching account resets state before the new account paints and bumps
  // the generation so older requests and Realtime callbacks become inert.
  if (state.userId !== userId) {
    generationRef.current += 1;
    setState(initialState(userId));
  }

  /** Applies an update only when the captured generation is still current. */
  const apply = useCallback(
    (generation: number, update: (current: NotificationsState) => NotificationsState) => {
      setState((current) => (generationRef.current === generation ? update(current) : current));
    },
    [],
  );

  const refreshFor = useCallback(
    async (generation: number) => {
      let result: Awaited<ReturnType<typeof loadNotifications>>;
      try {
        result = await loadNotifications();
      } catch {
        result = { items: [], unread: 0, failed: true };
      }
      apply(generation, (current) =>
        result.failed
          ? { ...current, loading: false, failed: true }
          : {
              ...current,
              items: result.items,
              unread: result.unread,
              loading: false,
              failed: false,
            },
      );
    },
    [apply],
  );

  const refresh = useCallback(async () => {
    if (stateRef.current.userId === null) return;
    await refreshFor(generationRef.current);
  }, [refreshFor]);

  // Seed on mount and whenever the account changes; the render-phase reset
  // above already cleared the previous guest's state.
  useEffect(() => {
    if (!userId) return;
    void refreshFor(generationRef.current);
  }, [refreshFor, userId]);

  // Realtime: one channel per guest, removed when the user changes or on
  // unmount. Callbacks are generation-guarded so an event from the old
  // subscription cannot touch the new account's state.
  useEffect(() => {
    if (!userId) return;
    const client = getAuthBrowserClient();
    if (!client) return;
    const generation = generationRef.current;
    const channel = client
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (generationRef.current !== generation) return;
          if (payload.eventType !== "INSERT") return;
          const row = toNotificationRow(payload.new);
          if (!row) return;
          apply(generation, (current) => {
            // A redelivered row is already represented: keep its current
            // (possibly read) state and never increment the count again.
            if (current.items.some((item) => item.id === row.id)) return current;
            return {
              ...current,
              items: mergeNotification(current.items, row),
              unread: current.unread + (row.read_at === null ? 1 : 0),
            };
          });
        },
      )
      .subscribe((status) => {
        // Refetch on every SUBSCRIBED, including a reconnect, so a dropped
        // socket cannot leave a gap and the count is reconciled.
        if (status === "SUBSCRIBED" && generationRef.current === generation) {
          void refreshFor(generation);
        }
      });
    return () => {
      void client.removeChannel(channel);
    };
  }, [apply, refreshFor, userId]);

  const markRead = useCallback(
    async (id: string) => {
      const generation = generationRef.current;
      const target = stateRef.current.items.find((item) => item.id === id);
      if (!target || target.read_at !== null) return;

      apply(generation, (current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === id && item.read_at === null
            ? { ...item, read_at: new Date().toISOString() }
            : item,
        ),
        unread: Math.max(0, current.unread - 1),
      }));

      let ok = false;
      let serverUnread: number | null = null;
      try {
        const result = await markNotificationRead({ data: { id } });
        ok = result.ok;
        if (result.ok) serverUnread = result.unread;
      } catch {
        ok = false;
      }

      if (ok) {
        apply(generation, (current) =>
          serverUnread === null ? current : { ...current, unread: serverUnread },
        );
        return;
      }

      // Roll back only this row, atomically with its count, then reconcile
      // the authoritative state so concurrent operations cannot drift.
      apply(generation, (current) => {
        const row = current.items.find((item) => item.id === id);
        if (!row || row.read_at === null) return current;
        return {
          ...current,
          items: current.items.map((item) => (item.id === id ? { ...item, read_at: null } : item)),
          unread: current.unread + 1,
        };
      });
      await refreshFor(generation);
    },
    [apply, refreshFor],
  );

  const markAllPendingRef = useRef(false);
  const markAllRead = useCallback(async () => {
    if (markAllPendingRef.current) return;
    const generation = generationRef.current;
    const snapshot = stateRef.current;
    if (snapshot.unread === 0 && snapshot.items.every((item) => item.read_at !== null)) return;

    markAllPendingRef.current = true;
    try {
      apply(generation, (current) => ({
        ...current,
        items: current.items.map((item) =>
          item.read_at === null ? { ...item, read_at: new Date().toISOString() } : item,
        ),
        unread: 0,
      }));
      const result = await markAllNotificationsRead();
      if (result.ok) {
        apply(generation, (current) => ({ ...current, unread: result.unread }));
      } else {
        apply(generation, () => snapshot);
        await refreshFor(generation);
      }
    } catch {
      apply(generation, () => snapshot);
      await refreshFor(generation);
    } finally {
      markAllPendingRef.current = false;
    }
  }, [apply, refreshFor]);

  const value = useMemo<NotificationsValue>(
    () => ({
      items: state.items,
      unread: state.unread,
      loading: state.loading,
      failed: state.failed,
      markRead,
      markAllRead,
      refresh,
    }),
    [markAllRead, markRead, refresh, state],
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
