import { createServerFn } from "@tanstack/react-start";

import { getAuthServerClient } from "./auth/server-client";
import {
  NOTIFICATION_COLUMNS,
  NOTIFICATION_LIST_LIMIT,
  toNotificationRow,
  type NotificationRow,
} from "./notifications";

/**
 * Server functions for the bell and the notifications tab. Each one resolves
 * the visitor from the request cookies and touches only that visitor's rows:
 * RLS on public.notifications is the boundary. No service key is used.
 */

export interface NotificationsData {
  items: NotificationRow[];
  unread: number;
  failed: boolean;
}

async function countUnread(
  client: NonNullable<ReturnType<typeof getAuthServerClient>>,
): Promise<number> {
  const { count } = await client
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  return count ?? 0;
}

export const loadNotifications = createServerFn({ method: "GET" }).handler(
  async (): Promise<NotificationsData> => {
    const client = getAuthServerClient();
    if (!client) return { items: [], unread: 0, failed: true };
    try {
      const { data, error } = await client
        .from("notifications")
        .select(NOTIFICATION_COLUMNS)
        .order("created_at", { ascending: false })
        .limit(NOTIFICATION_LIST_LIMIT);
      if (error) throw error;
      const items = (data ?? [])
        .map((row) => toNotificationRow(row))
        .filter((row): row is NotificationRow => row !== null);
      return { items, unread: await countUnread(client), failed: false };
    } catch {
      return { items: [], unread: 0, failed: true };
    }
  },
);

function idInput(input: unknown): { id: string } {
  const record = (input ?? {}) as Record<string, unknown>;
  return { id: typeof record["id"] === "string" ? record["id"] : "" };
}

export type MarkReadResult = { ok: true; unread: number } | { ok: false };

export const markNotificationRead = createServerFn({ method: "POST" })
  .validator(idInput)
  .handler(async ({ data }): Promise<MarkReadResult> => {
    const client = getAuthServerClient();
    if (!client || data.id === "") return { ok: false };
    // RLS restricts the update to the visitor's own row; the column grant
    // restricts it to read_at.
    const { error } = await client
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", data.id)
      .is("read_at", null);
    if (error) return { ok: false };
    return { ok: true, unread: await countUnread(client) };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" }).handler(
  async (): Promise<MarkReadResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false };
    const { error } = await client
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .is("read_at", null);
    if (error) return { ok: false };
    return { ok: true, unread: await countUnread(client) };
  },
);
