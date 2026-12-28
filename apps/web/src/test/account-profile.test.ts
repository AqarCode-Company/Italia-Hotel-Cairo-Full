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
  it("accepts the four tab ids, sends old privacy links to security, and falls back to bookings", () => {
    expect(parseAccountTab("bookings")).toBe("bookings");
    expect(parseAccountTab("personal")).toBe("personal");
    expect(parseAccountTab("security")).toBe("security");
    expect(parseAccountTab("notifications")).toBe("notifications");
    expect(parseAccountTab("privacy")).toBe("security");
    expect(parseAccountTab("nope")).toBe("bookings");
    expect(parseAccountTab(undefined)).toBe("bookings");
    expect(parseAccountTab(42)).toBe("bookings");
  });
});

describe("accountTabForKey", () => {
  it("moves with the arrows in LTR and wraps", () => {
    expect(accountTabForKey("bookings", "ArrowRight", "ltr")).toBe("notifications");
    expect(accountTabForKey("notifications", "ArrowLeft", "ltr")).toBe("bookings");
    expect(accountTabForKey("bookings", "ArrowLeft", "ltr")).toBe("security");
  });

  it("flips left and right in RTL", () => {
    expect(accountTabForKey("notifications", "ArrowRight", "rtl")).toBe("bookings");
    expect(accountTabForKey("notifications", "ArrowLeft", "rtl")).toBe("personal");
  });

  it("moves down and up the same way in both directions", () => {
    for (const direction of ["ltr", "rtl"] as const) {
      expect(accountTabForKey("bookings", "ArrowDown", direction)).toBe("notifications");
      expect(accountTabForKey("notifications", "ArrowUp", direction)).toBe("bookings");
    }
  });

  it("jumps to the ends with Home and End and ignores other keys", () => {
    expect(accountTabForKey("personal", "Home", "rtl")).toBe("bookings");
    expect(accountTabForKey("bookings", "End", "ltr")).toBe("security");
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
  it("builds the dated filename", () => {
    expect(accountExportFilename(new Date(2026, 11, 5))).toBe(
      "italia-hotel-account-2026-12-05.html",
    );
    expect(accountExportFilename(new Date(2027, 0, 9))).toBe(
      "italia-hotel-account-2027-01-09.html",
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

  it("refuses a phone number the booking form would refuse", () => {
    const profile = { displayName: "Sara", country: "" };
    expect(normalizeProfileInput({ ...profile, phone: "call me" }).errors).toEqual({
      phone: "invalid",
    });
    expect(normalizeProfileInput({ ...profile, phone: "\u0660\u0661\u0660 1234567" })).toEqual({
      value: { displayName: "Sara", phone: "010 1234567", country: null },
      errors: {},
    });
  });
});
