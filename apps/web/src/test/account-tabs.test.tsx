import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AccountTabStrip } from "@/features/account/account-tabs";
import type { AccountTab } from "@/lib/account-profile";

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "en",
    t: (key: string) => key,
  }),
}));

function Harness() {
  const [selected, setSelected] = useState<AccountTab>("bookings");
  return (
    <div>
      <AccountTabStrip selected={selected} onSelect={setSelected} />
    </div>
  );
}

describe("AccountTabStrip", () => {
  it("renders four tabs with exactly one selected", () => {
    render(<Harness />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(4);
    expect(tabs.filter((tab) => tab.getAttribute("aria-selected") === "true")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "tabs.bookings" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "tabs.bookings" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "tabs.security" })).toHaveAttribute("tabindex", "-1");
  });

  it("moves the selection and focus to the next tab with an arrow key", async () => {
    render(<Harness />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "tabs.bookings" }), {
      key: "ArrowRight",
    });

    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "tabs.notifications" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    expect(screen.getByRole("tab", { name: "tabs.notifications" })).toHaveFocus();
  });
});
