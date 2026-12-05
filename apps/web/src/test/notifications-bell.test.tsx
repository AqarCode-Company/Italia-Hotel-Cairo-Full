import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotificationBell } from "@/features/notifications/notification-bell";
import {
  NotificationsContext,
  type NotificationsValue,
} from "@/features/notifications/notifications-context";

if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}
if (typeof Element.prototype.scrollIntoView === "undefined") {
  Element.prototype.scrollIntoView = () => {};
}

const session = vi.hoisted(() => ({
  user: null as { id: string; email: string | null } | null,
}));

vi.mock("@/features/auth/session-hooks", () => ({
  useAuthSession: () => ({ user: session.user, signOut: async () => true }),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    search: _search,
    params: _params,
    activeProps: _activeProps,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    search?: unknown;
    params?: unknown;
    activeProps?: Record<string, unknown>;
  }) => <a href={to} {...props} />,
}));

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "en",
    t: (key: string, options?: Record<string, unknown>) => {
      const strings: Record<string, string> = {
        "notifications.heading": "Notifications",
        "notifications.badgeLabel": "Notifications, {{count}} unread",
        "notifications.markAll": "Mark all as read",
        "notifications.marking": "Marking...",
        "notifications.unread": "Unread",
        "notifications.viewAll": "View all notifications",
        "notifications.empty": "Nothing yet.",
        "notifications.kinds.booking_created": "Your booking {{reference}} was received.",
        "notifications.kinds.booking_linked": "Booking {{reference}} was linked to your account.",
        "notifications.kinds.booking_status": "Your booking {{reference}} is now {{status}}.",
        "notifications.kinds.unknown": "You have a new account update.",
        "status.new": "New",
      };
      let value = strings[key] ?? key;
      for (const [name, raw] of Object.entries(options ?? {})) {
        value = value.replace(`{{${name}}}`, String(raw));
      }
      return value;
    },
  }),
}));

function value(overrides: Partial<NotificationsValue> = {}): NotificationsValue {
  return {
    items: [],
    unread: 0,
    loading: false,
    failed: false,
    markRead: vi.fn(async () => {}),
    markAllRead: vi.fn(async () => {}),
    refresh: vi.fn(async () => {}),
    ...overrides,
  };
}

function renderBell(notifications: NotificationsValue = value()) {
  return render(
    <NotificationsContext.Provider value={notifications}>
      <NotificationBell />
    </NotificationsContext.Provider>,
  );
}

describe("NotificationBell", () => {
  beforeEach(() => {
    session.user = { id: "user-1", email: "guest@example.com" };
  });

  it("is hidden when signed out", () => {
    session.user = null;
    renderBell();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("carries the unread count in the badge and the accessible name", () => {
    renderBell(value({ unread: 3 }));
    const trigger = screen.getByRole("button", { name: "Notifications, 3 unread" });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows no badge at zero", () => {
    renderBell(value({ unread: 0 }));
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("caps the badge at 9+ above nine", () => {
    renderBell(value({ unread: 12 }));
    expect(screen.getByText("9+")).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the bell", async () => {
    renderBell(value({ unread: 1 }));
    const trigger = screen.getByRole("button", { name: "Notifications, 1 unread" });
    fireEvent.click(trigger);

    expect(await screen.findByText("Mark all as read")).toBeInTheDocument();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("resets the mark-all pending state when the request rejects", async () => {
    const markAllRead = vi.fn(() => Promise.reject(new Error("offline")));
    renderBell(value({ unread: 2, markAllRead }));
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 2 unread" }));

    fireEvent.click(await screen.findByRole("button", { name: "Mark all as read" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Mark all as read" })).toBeEnabled(),
    );
    expect(markAllRead).toHaveBeenCalledTimes(1);
  });
});
