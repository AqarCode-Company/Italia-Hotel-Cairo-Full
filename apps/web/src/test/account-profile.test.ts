import { describe, expect, it } from "vitest";

import {
  accountExportFilename,
  accountTabForKey,
  checkAvatarFile,
  displayNameFor,
  initialsFor,
  normalizeProfileInput,
  parseAccountTab,
} from "@/lib/account-profile";

describe("parseAccountTab", () => {
  it("accepts the five tab ids and falls back to bookings", () => {
    expect(parseAccountTab("bookings")).toBe("bookings");
    expect(parseAccountTab("personal")).toBe("personal");
    expect(parseAccountTab("security")).toBe("security");
    expect(parseAccountTab("notifications")).toBe("notifications");
    expect(parseAccountTab("privacy")).toBe("privacy");
    expect(parseAccountTab("nope")).toBe("bookings");
    expect(parseAccountTab(undefined)).toBe("bookings");
    expect(parseAccountTab(42)).toBe("bookings");
  });
});

describe("accountTabForKey", () => {
  it("moves with ArrowLeft and ArrowRight in LTR and wraps", () => {
    expect(accountTabForKey("bookings", "ArrowRight", "ltr")).toBe("personal");
    expect(accountTabForKey("personal", "ArrowLeft", "ltr")).toBe("bookings");
    expect(accountTabForKey("bookings", "ArrowLeft", "ltr")).toBe("privacy");
    expect(accountTabForKey("privacy", "ArrowRight", "ltr")).toBe("bookings");
  });

  it("flips the arrows in RTL: ArrowRight moves toward the start", () => {
    expect(accountTabForKey("personal", "ArrowRight", "rtl")).toBe("bookings");
    expect(accountTabForKey("personal", "ArrowLeft", "rtl")).toBe("security");
    expect(accountTabForKey("bookings", "ArrowRight", "rtl")).toBe("privacy");
  });

  it("jumps to the ends with Home and End and ignores other keys", () => {
    expect(accountTabForKey("security", "Home", "ltr")).toBe("bookings");
    expect(accountTabForKey("bookings", "End", "ltr")).toBe("privacy");
    expect(accountTabForKey("security", "Home", "rtl")).toBe("bookings");
    expect(accountTabForKey("security", "End", "rtl")).toBe("privacy");
    expect(accountTabForKey("security", "Enter", "ltr")).toBeNull();
  });
});

describe("checkAvatarFile", () => {
  it("accepts JPEG, PNG and WebP with the matching extension", () => {
    expect(checkAvatarFile({ type: "image/jpeg", size: 100 })).toEqual({
      ok: true,
      extension: "jpg",
    });
    expect(checkAvatarFile({ type: "image/png", size: 100 })).toEqual({
      ok: true,
      extension: "png",
    });
    expect(checkAvatarFile({ type: "image/webp", size: 100 })).toEqual({
      ok: true,
      extension: "webp",
    });
  });

  it("refuses other types before checking the size", () => {
    expect(checkAvatarFile({ type: "application/pdf", size: 1024 })).toEqual({
      ok: false,
      reason: "type",
    });
  });

  it("refuses files over 2 MB", () => {
    expect(checkAvatarFile({ type: "image/png", size: 2 * 1024 * 1024 + 1 })).toEqual({
      ok: false,
      reason: "size",
    });
    expect(checkAvatarFile({ type: "image/png", size: 2 * 1024 * 1024 })).toEqual({
      ok: true,
      extension: "png",
    });
  });
});

describe("accountExportFilename", () => {
  it("builds the dated JSON filename", () => {
    expect(accountExportFilename(new Date(2026, 11, 5))).toBe(
      "italia-hotel-account-2026-12-05.json",
    );
    expect(accountExportFilename(new Date(2027, 0, 9))).toBe(
      "italia-hotel-account-2027-01-09.json",
    );
  });
});

describe("display helpers", () => {
  it("falls back to the email local part and then a translated fallback", () => {
    expect(displayNameFor("  Sara  ", "sara@example.com")).toBe("Sara");
    expect(displayNameFor("", "sara@example.com")).toBe("sara");
    expect(displayNameFor("", null, "ضيف")).toBe("ضيف");
  });

  it("takes at most two initials, including non-Latin scripts", () => {
    expect(initialsFor("Sara Ahmed")).toBe("SA");
    expect(initialsFor("محمد أحمد")).toBe("مأ");
    expect(initialsFor("")).toBe("?");
  });
});

describe("normalizeProfileInput", () => {
  it("trims, nulls empty optional fields and flags overlong values", () => {
    expect(normalizeProfileInput({ displayName: " Sara ", phone: "", country: " Egypt " })).toEqual(
      {
        value: { displayName: "Sara", phone: null, country: "Egypt" },
        errors: {},
      },
    );
    const tooLong = normalizeProfileInput({
      displayName: "x".repeat(81),
      phone: "1".repeat(31),
      country: "y".repeat(61),
    });
    expect(tooLong.errors).toEqual({
      displayName: "tooLong",
      phone: "tooLong",
      country: "tooLong",
    });
  });
});
