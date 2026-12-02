import { describe, expect, it } from "vitest";
import { sanitizeSearch, isSearchSafe } from "../search";

describe("sanitizeSearch", () => {
  it("strips dangerous PostgREST characters", () => {
    expect(sanitizeSearch("hello,world")).toBe("helloworld");
    expect(sanitizeSearch("(injected)")).toBe("injected");
    expect(sanitizeSearch("back\\slash")).toBe("backslash");
    expect(sanitizeSearch("wild%card")).toBe("wildcard");
    expect(sanitizeSearch("star*card")).toBe("starcard");
  });

  it("caps at 80 characters", () => {
    const long = "a".repeat(100);
    expect(sanitizeSearch(long)).toHaveLength(80);
  });

  it("handles null and empty", () => {
    expect(sanitizeSearch(null)).toBe("");
    expect(sanitizeSearch("")).toBe("");
    expect(sanitizeSearch("   ")).toBe("");
  });

  it("preserves safe characters", () => {
    const safe = "Ahmed IHC-261205-ABCD +20 100";
    expect(sanitizeSearch(safe)).toBe(safe);
  });

  it("hostile string cannot inject a condition", () => {
    const hostile = "x),reference_code.eq.IHC-000000-ZZZZ,(y";
    const result = sanitizeSearch(hostile);
    expect(result).not.toContain(",");
    expect(result).not.toContain("(");
    expect(result).not.toContain(")");
  });
});

describe("isSearchSafe", () => {
  it("returns true for safe strings", () => {
    expect(isSearchSafe("Ahmed")).toBe(true);
  });
  it("returns false for strings with dangerous chars", () => {
    expect(isSearchSafe("a,b")).toBe(false);
    expect(isSearchSafe("a%b")).toBe(false);
  });
});
