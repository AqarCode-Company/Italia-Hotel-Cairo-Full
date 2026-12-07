import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotificationsProvider } from "@/features/notifications/notifications-provider";
import { useNotifications } from "@/features/notifications/notifications-context";
import type { NotificationRow } from "@/lib/notifications";

const mocks = vi.hoisted(() => ({
  loadNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
  markAllNotificationsRead: vi.fn(),
  removeChannel: vi.fn(),
  handlers: [] as Array<(payload: { eventType: string; new: Record<string, unknown> }) => void>,
  subscribers: [] as Array<(status: string) => void>,
  channelCalls: [] as string[],
}));

const session = vi.hoisted(() => ({
  user: null as { id: string; email: string | null } | null,
}));

vi.mock("@/features/auth/session-hooks", () => ({
  useAuthSession: () => ({ user: session.user, signOut: async () => true }),
}));

vi.mock("@/lib/notifications-data", () => ({
  loadNotifications: mocks.loadNotifications,
  markNotificationRead: mocks.markNotificationRead,
  markAllNotificationsRead: mocks.markAllNotificationsRead,
}));

vi.mock("@/lib/auth/browser-client", () => ({
  getAuthBrowserClient: () => {
    const channel = {
      on: (_event: string, _filter: unknown, handler: (payload: unknown) => void) => {
        mocks.handlers.push(
          handler as (payload: { eventType: string; new: Record<string, unknown> }) => void,
        );
        return channel;
      },
      subscribe: (callback: (status: string) => void) => {
        mocks.subscribers.push(callback);
        return channel;
      },
    };
    return {
      channel: (name: string) => {
        mocks.channelCalls.push(name);
        return channel;
      },
      removeChannel: mocks.removeChannel,
    };
  },
}));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function row(id: string, overrides: Partial<NotificationRow> = {}): NotificationRow {
  return {
    id,
    kind: "booking_created",
    data: { reference_code: `IHC-${id}` },
    read_at: null,
    created_at: `2026-12-05T10:00:0${id.replace(/\D/g, "") || "0"}Z`,
    ...overrides,
  };
}

function data(items: NotificationRow[], unread: number) {
  return { items, unread, failed: false };
}

function Probe() {
  const { items, unread, loading, failed, markRead, markAllRead, refresh } = useNotifications();
  return (
    <div>
      <span data-testid="ids">{items.map((item) => item.id).join(",")}</span>
      <span data-testid="reads">
        {items.map((item) => `${item.id}:${item.read_at ? "read" : "unread"}`).join(",")}
      </span>
      <span data-testid="unread">{unread}</span>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="failed">{String(failed)}</span>
      <button type="button" onClick={() => void markRead("n1")}>
        read-n1
      </button>
      <button type="button" onClick={() => void markRead("n2")}>
        read-n2
      </button>
      <button type="button" onClick={() => void markAllRead()}>
        read-all
      </button>
      <button type="button" onClick={() => void refresh()}>
        refresh
      </button>
    </div>
  );
}

function renderProvider() {
  return render(
    <NotificationsProvider>
      <Probe />
    </NotificationsProvider>,
  );
}

const userA = { id: "user-a", email: "a@example.com" };
const userB = { id: "user-b", email: "b@example.com" };

beforeEach(() => {
  mocks.loadNotifications.mockReset();
  mocks.markNotificationRead.mockReset();
  mocks.markAllNotificationsRead.mockReset();
  mocks.removeChannel.mockReset();
  mocks.handlers.length = 0;
  mocks.subscribers.length = 0;
  mocks.channelCalls.length = 0;
  mocks.loadNotifications.mockResolvedValue(data([], 0));
  mocks.markNotificationRead.mockResolvedValue({ ok: true, unread: 0 });
  mocks.markAllNotificationsRead.mockResolvedValue({ ok: true, unread: 0 });
  session.user = userA;
});

describe("account isolation", () => {
  it("ignores Guest A's late load after Guest B signs in", async () => {
    const pendingA = deferred<ReturnType<typeof data>>();
    mocks.loadNotifications
      .mockImplementationOnce(() => pendingA.promise)
      .mockResolvedValueOnce(data([row("b1")], 1));

    const view = renderProvider();
    session.user = userB;
    view.rerender(
      <NotificationsProvider>
        <Probe />
      </NotificationsProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("b1"));

    await act(async () => {
      pendingA.resolve(data([row("a1")], 5));
      await pendingA.promise;
    });

    expect(screen.getByTestId("ids")).toHaveTextContent("b1");
    expect(screen.getByTestId("ids")).not.toHaveTextContent("a1");
    expect(screen.getByTestId("unread")).toHaveTextContent("1");
  });

  it("clears the previous guest's state immediately on sign-out", async () => {
    mocks.loadNotifications.mockResolvedValueOnce(data([row("a1")], 3));
    const view = renderProvider();
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("a1"));

    session.user = null;
    view.rerender(
      <NotificationsProvider>
        <Probe />
      </NotificationsProvider>,
    );

    // The render-phase reset runs before the effect, so nothing of A remains.
    expect(screen.getByTestId("ids")).toBeEmptyDOMElement();
    expect(screen.getByTestId("unread")).toHaveTextContent("0");
    expect(screen.getByTestId("loading")).toHaveTextContent("false");
  });

  it("removes the old channel and ignores events from the old subscription", async () => {
    const view = renderProvider();
    await waitFor(() => expect(mocks.handlers).toHaveLength(1));
    const oldHandler = mocks.handlers[0]!;

    session.user = userB;
    view.rerender(
      <NotificationsProvider>
        <Probe />
      </NotificationsProvider>,
    );
    await waitFor(() => expect(mocks.channelCalls).toHaveLength(2));
    expect(mocks.removeChannel).toHaveBeenCalled();

    act(() => {
      oldHandler({
        eventType: "INSERT",
        new: { ...row("a1"), user_id: userA.id },
      });
    });

    expect(screen.queryByText("a1")).not.toBeInTheDocument();
    expect(screen.getByTestId("unread")).toHaveTextContent("0");
  });
});

describe("Realtime consistency", () => {
  async function setup() {
    renderProvider();
    await waitFor(() => expect(mocks.handlers).toHaveLength(1));
    return mocks.handlers[0]!;
  }

  it("counts a duplicate INSERT once and keeps the read state", async () => {
    const handler = await setup();
    const payload = {
      eventType: "INSERT",
      new: { ...row("n1"), user_id: userA.id },
    };

    act(() => handler(payload));
    act(() => handler(payload));

    expect(screen.getByTestId("ids")).toHaveTextContent("n1");
    expect(screen.getByTestId("unread")).toHaveTextContent("1");
  });

  it("counts distinct INSERT events separately", async () => {
    const handler = await setup();
    act(() => handler({ eventType: "INSERT", new: { ...row("n1"), user_id: userA.id } }));
    act(() => handler({ eventType: "INSERT", new: { ...row("n2"), user_id: userA.id } }));
    expect(screen.getByTestId("ids")).toHaveTextContent("n1");
    expect(screen.getByTestId("ids")).toHaveTextContent("n2");
    expect(screen.getByTestId("unread")).toHaveTextContent("2");
  });

  it("does not make a read notification unread again on duplicate delivery", async () => {
    const handler = await setup();
    const payload = { eventType: "INSERT", new: { ...row("n1"), user_id: userA.id } };
    act(() => handler(payload));
    mocks.markNotificationRead.mockResolvedValueOnce({ ok: true, unread: 0 });
    act(() => screen.getByRole("button", { name: "read-n1" }).click());
    await waitFor(() => expect(screen.getByTestId("reads")).toHaveTextContent("n1:read"));

    act(() => handler(payload));

    expect(screen.getByTestId("reads")).toHaveTextContent("n1:read");
    expect(screen.getByTestId("unread")).toHaveTextContent("0");
  });

  it("reconciles with the server on refresh after an INSERT", async () => {
    const handler = await setup();
    act(() => handler({ eventType: "INSERT", new: { ...row("n1"), user_id: userA.id } }));
    mocks.loadNotifications.mockResolvedValueOnce(
      data([row("n1", { read_at: "2026-12-05T11:00:00Z" })], 0),
    );

    act(() => screen.getByRole("button", { name: "refresh" }).click());

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("0"));
    expect(screen.getByTestId("reads")).toHaveTextContent("n1:read");
  });

  it("refetches on every SUBSCRIBED, including a reconnect", async () => {
    await setup();
    expect(mocks.loadNotifications).toHaveBeenCalledTimes(1);
    act(() => mocks.subscribers[0]!("SUBSCRIBED"));
    await waitFor(() => expect(mocks.loadNotifications).toHaveBeenCalledTimes(2));
    act(() => mocks.subscribers[0]!("SUBSCRIBED"));
    await waitFor(() => expect(mocks.loadNotifications).toHaveBeenCalledTimes(3));
  });
});

describe("mark one notification as read", () => {
  it("keeps the row read on success", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1")], 1));
    mocks.markNotificationRead.mockResolvedValue({ ok: true, unread: 0 });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("n1"));

    act(() => screen.getByRole("button", { name: "read-n1" }).click());

    await waitFor(() => expect(screen.getByTestId("reads")).toHaveTextContent("n1:read"));
    expect(screen.getByTestId("unread")).toHaveTextContent("0");
  });

  it("restores the row and the count when the server resolves with an error", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1")], 1));
    mocks.markNotificationRead.mockResolvedValue({ ok: false });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("n1"));

    act(() => screen.getByRole("button", { name: "read-n1" }).click());

    await waitFor(() => expect(screen.getByTestId("reads")).toHaveTextContent("n1:unread"));
    expect(screen.getByTestId("unread")).toHaveTextContent("1");
  });

  it("restores the row and the count when the request rejects", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1")], 1));
    mocks.markNotificationRead.mockRejectedValue(new Error("offline"));
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("n1"));

    act(() => screen.getByRole("button", { name: "read-n1" }).click());

    await waitFor(() => expect(screen.getByTestId("reads")).toHaveTextContent("n1:unread"));
    expect(screen.getByTestId("unread")).toHaveTextContent("1");
  });

  it("does not revert an unrelated successful update when another row fails", async () => {
    mocks.loadNotifications
      .mockResolvedValueOnce(data([row("n1"), row("n2")], 2))
      // After n1's failure the provider reconciles with the server: n2 is
      // persisted as read, n1 is still unread.
      .mockResolvedValue(data([row("n1"), row("n2", { read_at: "2026-12-05T11:00:00Z" })], 1));
    mocks.markNotificationRead.mockImplementation(({ data: input }: { data: { id: string } }) =>
      input.id === "n1" ? Promise.resolve({ ok: false }) : Promise.resolve({ ok: true, unread: 1 }),
    );
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ids")).toHaveTextContent("n1"));

    act(() => screen.getByRole("button", { name: "read-n1" }).click());
    act(() => screen.getByRole("button", { name: "read-n2" }).click());

    await waitFor(() => {
      expect(screen.getByTestId("reads")).toHaveTextContent("n1:unread");
      expect(screen.getByTestId("reads")).toHaveTextContent("n2:read");
    });
    expect(screen.getByTestId("unread")).toHaveTextContent("1");
  });
});

describe("mark all as read", () => {
  it("marks every row read on success", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1"), row("n2")], 2));
    mocks.markAllNotificationsRead.mockResolvedValue({ ok: true, unread: 0 });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("2"));

    act(() => screen.getByRole("button", { name: "read-all" }).click());

    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("0"));
    expect(screen.getByTestId("reads")).toHaveTextContent("n1:read");
    expect(screen.getByTestId("reads")).toHaveTextContent("n2:read");
  });

  it("restores the rows when the server resolves with an error", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1"), row("n2")], 2));
    mocks.markAllNotificationsRead.mockResolvedValue({ ok: false });
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("2"));

    act(() => screen.getByRole("button", { name: "read-all" }).click());

    await waitFor(() =>
      expect(screen.getByTestId("reads")).toHaveTextContent("n1:unread,n2:unread"),
    );
    expect(screen.getByTestId("unread")).toHaveTextContent("2");
  });

  it("restores the rows when the request rejects", async () => {
    mocks.loadNotifications.mockResolvedValue(data([row("n1"), row("n2")], 2));
    mocks.markAllNotificationsRead.mockRejectedValue(new Error("offline"));
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("unread")).toHaveTextContent("2"));

    act(() => screen.getByRole("button", { name: "read-all" }).click());

    await waitFor(() =>
      expect(screen.getByTestId("reads")).toHaveTextContent("n1:unread,n2:unread"),
    );
    expect(screen.getByTestId("unread")).toHaveTextContent("2");
  });
});
