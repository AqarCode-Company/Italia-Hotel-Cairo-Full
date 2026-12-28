import { describe, expect, it } from "vitest";
import { parseInviteHash, passwordIssue } from "../invite";

describe("parseInviteHash", () => {
  it("reads the session from an invitation link", () => {
    expect(parseInviteHash("#access_token=a&refresh_token=r&type=invite&expires_in=3600")).toEqual({
      access_token: "a",
      refresh_token: "r",
    });
  });

  it("refuses expired, incomplete and other kinds of link", () => {
    expect(parseInviteHash("")).toBeNull();
    expect(parseInviteHash("#error=access_denied&error_code=otp_expired")).toBeNull();
    expect(parseInviteHash("#access_token=a&type=invite")).toBeNull();
    expect(parseInviteHash("#access_token=a&refresh_token=r&type=magiclink")).toBeNull();
  });
});

describe("passwordIssue", () => {
  it("checks the length, then that both entries match", () => {
    expect(passwordIssue("short", "short")).toBe("short");
    expect(passwordIssue("long-enough", "different")).toBe("mismatch");
    expect(passwordIssue("long-enough", "long-enough")).toBeNull();
  });
});
