import { describe, expect, it, vi } from "vitest";

import {
  badgeCount,
  formatNotificationTime,
  mergeNotification,
  notificationTarget,
  notificationText,
  unreadCount,
  type NotificationRow,
} from "@/lib/notifications";

function row(
  id: string,
  createdAt: string,
  overrides: Partial<NotificationRow> = {},
): NotificationRow {
  return {
    id,
    kind: "booking_created",
    data: { reference_code: "IHC-1" },
    read_at: null,
    created_at: createdAt,
    ...overrides,
  };
}

describe("mergeNotification", () => {
  it("dedupes by id, keeping the incoming copy", () => {
    const merged = mergeNotification(
      [row("a", "2026-12-05T10:00:00Z")],
      row("a", "2026-12-05T10:00:00Z", { read_at: "2026-12-05T11:00:00Z" }),
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]!.read_at).toBe("2026-12-05T11:00:00Z");
  });

  it("keeps the list newest first", () => {
    const merged = mergeNotification(
      [row("old", "2026-01-01T00:00:00Z")],
      row("new", "2026-02-01T00:00:00Z"),
    );
    expect(merged.map((item) => item.id)).toEqual(["new", "old"]);
  });

  it("caps the list at 50", () => {
    const existing = Array.from({ length: 50 }, (_, index) =>
      row(`n${index}`, `2026-01-01T00:00:${String(index).padStart(2, "0")}Z`),
    );
    const merged = mergeNotification(existing, row("incoming", "2027-01-01T00:00:00Z"));
    expect(merged).toHaveLength(50);
    expect(merged[0]!.id).toBe("incoming");
  });
});

describe("unreadCount", () => {
  it("counts only rows without read_at", () => {
    expect(
      unreadCount([
        row("a", "2026-01-01T00:00:00Z"),
        row("b", "2026-01-01T00:00:00Z", { read_at: "2026-01-02T00:00:00Z" }),
      ]),
    ).toBe(1);
  });
});

describe("notificationTarget", () => {
  it("opens the booking detail route when the row carries a reference", () => {
    expect(notificationTarget("booking_status", { reference_code: "IHC-261205-ABCD" })).toEqual({
      to: "/account/bookings/$reference",
      params: { reference: "IHC-261205-ABCD" },
    });
  });

  it("falls back to the bookings tab without a reference", () => {
    expect(notificationTarget("booking_created", {})).toEqual({
      to: "/account",
      search: { tab: "bookings" },
    });
    expect(notificationTarget("mystery", { reference_code: "IHC-1" })).toEqual({
      to: "/account",
      search: { tab: "bookings" },
    });
  });
});

describe("notificationText", () => {
  const t = vi.fn((key: string, options?: Record<string, unknown>) =>
    options ? `${key}|${Object.values(options).join("|")}` : key,
  );

  it("resolves the kind key with its interpolation and translates the status", () => {
    const text = notificationText(
      "booking_status",
      { reference_code: "IHC-1", status: "confirmed" },
      t,
    );
    expect(t).toHaveBeenCalledWith("status.confirmed", {});
    expect(text).toBe("notifications.kinds.booking_status|IHC-1|status.confirmed|");
  });

  it("falls back to a neutral line for an unknown kind", () => {
    expect(notificationText("from_a_future_migration", {}, t)).toBe(
      "account:notifications.kinds.unknown|",
    );
  });
});

describe("formatNotificationTime", () => {
  it("is stable for a fixed date and follows the locale", () => {
    const iso = "2026-12-05T10:30:00Z";
    const en = formatNotificationTime(iso, "en");
    expect(en).toBe(formatNotificationTime(iso, "en"));
    expect(en).toContain("2026");

    const ar = formatNotificationTime(iso, "ar");
    expect(ar).not.toBe(en);
    expect(ar).toMatch(/[\u0600-\u06FF]/);
  });

  it("returns the input when it is not a valid date", () => {
    expect(formatNotificationTime("not-a-date", "en")).toBe("not-a-date");
  });
});

describe("badgeCount", () => {
  it("is empty at zero, the count up to nine, then 9+", () => {
    expect(badgeCount(0)).toBe("");
    expect(badgeCount(3)).toBe("3");
    expect(badgeCount(9)).toBe("9");
    expect(badgeCount(10)).toBe("9+");
    expect(badgeCount(120)).toBe("9+");
  });
});
