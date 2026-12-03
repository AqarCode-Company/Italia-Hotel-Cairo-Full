import { describe, expect, it } from "vitest";
import { parseDateOnly, formatDateOnly, nightsBetween } from "../dates";

describe("parseDateOnly", () => {
  it("parses a valid ISO date without timezone shift", () => {
    const d = parseDateOnly("2026-12-05");
    expect(d?.getFullYear()).toBe(2026);
    expect(d?.getMonth()).toBe(11); // 0-indexed
    expect(d?.getDate()).toBe(5);
  });

  it("returns null for invalid strings", () => {
    expect(parseDateOnly("not-a-date")).toBeNull();
    expect(parseDateOnly("")).toBeNull();
  });
});

describe("formatDateOnly", () => {
  it("formats in English without timezone off-by-one", () => {
    // The key test: a date-only string must never shift the displayed day
    const result = formatDateOnly("2026-12-05", "en");
    expect(result).toContain("5");
    expect(result).toContain("2026");
  });

  it("returns em-dash for null/undefined", () => {
    expect(formatDateOnly(null, "en")).toBe("—");
    expect(formatDateOnly(undefined, "en")).toBe("—");
  });
});

describe("nightsBetween", () => {
  it("calculates nights correctly", () => {
    expect(nightsBetween("2026-12-10", "2026-12-12")).toBe(2);
    expect(nightsBetween("2026-12-10", "2026-12-11")).toBe(1);
  });

  it("returns null when order is wrong or strings are invalid", () => {
    expect(nightsBetween("2026-12-12", "2026-12-10")).toBeNull();
    expect(nightsBetween("bad", "2026-12-10")).toBeNull();
  });
});
