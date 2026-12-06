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
  useSiteCopy: () => ({
    t: (key: string) =>
      ({
        "personal.avatar": "Avatar",
        "personal.avatarChoose": "Choose avatar",
        "personal.avatarUploading": "Uploading...",
        "personal.avatarHint": "JPEG, PNG or WebP, up to 2 MB.",
        "personal.avatarEmpty": "No avatar",
        "personal.avatarType": "Unsupported image type.",
        "personal.avatarSize": "The image is too large.",
        "personal.avatarError": "Could not save the avatar.",
        "personal.avatarSaved": "Avatar saved.",
        "personal.heading": "Personal data",
        "personal.displayName": "Display name",
        "personal.displayNamePlaceholder": "Your name",
        "personal.phone": "Phone",
        "personal.phonePlaceholder": "Phone number",
        "personal.country": "Country",
        "personal.countryPlaceholder": "Country",
        "personal.tooLong": "Too long",
        "personal.save": "Save",
        "personal.saving": "Saving...",
        "personal.saved": "Saved.",
        "personal.error": "Could not save.",
      })[key] ?? key,
  }),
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
  const onAvatarSaved = vi.fn();
  const { container } = render(
    <PersonalPanel
      profile={PROFILE}
      avatarUrl="https://old.example/avatar.jpg"
      onProfileSaved={vi.fn()}
      onAvatarSaved={onAvatarSaved}
    />,
  );
  return { container, onAvatarSaved };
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
      return { ok: true, avatarPath: "user-1/avatar.png", avatarUrl: "https://new.example" };
    });
    mocks.remove.mockImplementation(async () => {
      order.push("remove");
      return { error: null };
    });

    const { container, onAvatarSaved } = renderPanel();
    chooseFile(container);

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(["user-1/avatar.jpg"]));
    expect(order).toEqual(["upload", "save", "remove"]);
    expect(onAvatarSaved).toHaveBeenCalledWith("user-1/avatar.png", "https://new.example");
  });

  it("keeps the old avatar when saving the new path fails", async () => {
    mocks.upload.mockResolvedValue({ error: null });
    mocks.saveAvatarPath.mockResolvedValue({ ok: false, reason: "failed" });

    const { container, onAvatarSaved } = renderPanel();
    chooseFile(container);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Could not save the avatar."),
    );
    expect(mocks.remove).not.toHaveBeenCalled();
    expect(onAvatarSaved).not.toHaveBeenCalled();
  });
});
