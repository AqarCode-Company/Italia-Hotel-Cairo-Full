import { createContext, useContext } from "react";

import type { NotificationRow } from "@/lib/notifications";

export interface NotificationsValue {
  items: NotificationRow[];
  unread: number;
  loading: boolean;
  failed: boolean;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  refresh: () => Promise<void>;
}

/** Safe default keeps isolated components renderable outside the provider. */
export const NotificationsContext = createContext<NotificationsValue>({
  items: [],
  unread: 0,
  loading: false,
  failed: false,
  markRead: async () => {},
  markAllRead: async () => {},
  refresh: async () => {},
});

export function useNotifications(): NotificationsValue {
  return useContext(NotificationsContext);
}
