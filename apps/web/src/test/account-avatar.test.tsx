import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PersonalPanel } from "@/features/account/personal-panel";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(),
  remove: vi.fn(),
  saveAvatarPath: vi.fn(),
  saveGuestProfile: vi.fn(),
}));

vi.mock("@/lib/account-data", () => ({
  saveAvatarPath: mocks.saveAvatarPath,
  saveGuestProfile: mocks.saveGuestProfile,
}));

vi.mock("@/lib/auth/browser-client", () => ({
  getAuthBrowserClient: () => ({
    storage: {
      from: () => ({ upload: mocks.upload, remove: mocks.remove }),
    },
  }),
}));

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({ t: (key: string) => key }),
}));

const PROFILE = {
  user_id: "user-1",
  display_name: "Sara",
  phone: null,
  country: null,
  avatar_path: "user-1/avatar.jpg",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

function renderPanel() {
  const onSaved = vi.fn();
  const { container } = render(
    <PersonalPanel
      profile={PROFILE}
      avatarUrl="https://old.example/avatar.jpg"
      email="sara@example.com"
      onSaved={onSaved}
    />,
  );
  return { container, onSaved };
}

function chooseFile(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>("#avatar-file");
  if (!input) throw new Error("avatar input not found");
  const file = new File(["avatar"], "avatar.png", { type: "image/png" });
  fireEvent.change(input, { target: { files: [file] } });
}

describe("PersonalPanel avatar replacement", () => {
  beforeEach(() => {
    mocks.upload.mockReset();
    mocks.remove.mockReset();
    mocks.saveAvatarPath.mockReset();
    mocks.saveGuestProfile.mockReset();
  });

  it("uploads and saves the new avatar before deleting the old object", async () => {
    const order: string[] = [];
    mocks.upload.mockImplementation(async () => {
      order.push("upload");
      return { error: null };
    });
    mocks.saveAvatarPath.mockImplementation(async () => {
      order.push("save");
      return { ok: true };
    });
    mocks.remove.mockImplementation(async () => {
      order.push("remove");
      return { error: null };
    });

    const { container, onSaved } = renderPanel();
    chooseFile(container);

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(["user-1/avatar.jpg"]));
    expect(order).toEqual(["upload", "save", "remove"]);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });

  it("keeps the old avatar when saving the new path fails", async () => {
    mocks.upload.mockResolvedValue({ error: null });
    mocks.saveAvatarPath.mockResolvedValue({ ok: false, reason: "failed" });

    const { container, onSaved } = renderPanel();
    chooseFile(container);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("personal.avatarError"),
    );
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("removes the photo from the profile before deleting the file", async () => {
    mocks.remove.mockResolvedValue({ error: null });
    mocks.saveAvatarPath.mockResolvedValue({ ok: true });

    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "personal.avatarRemove" }));

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(["user-1/avatar.jpg"]));
    expect(mocks.saveAvatarPath).toHaveBeenCalledWith({ data: { avatarPath: null } });
    expect(mocks.upload).not.toHaveBeenCalled();
  });
});

describe("PersonalPanel form", () => {
  it("enables saving only after a change and never strands the button on a lost connection", async () => {
    mocks.saveGuestProfile.mockReset().mockRejectedValue(new Error("offline"));
    renderPanel();
    const save = screen.getByRole("button", { name: "personal.save" });
    expect(save).toBeDisabled();

    fireEvent.change(screen.getByLabelText("personal.displayName"), {
      target: { value: "Sara Ahmed" },
    });
    expect(save).toBeEnabled();
    fireEvent.click(save);

    expect(await screen.findByRole("alert")).toHaveTextContent("personal.error");
    expect(save).toBeEnabled();
  });
});
