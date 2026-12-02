import { describe, expect, it } from "vitest";
import { validateReportRange, MAX_REPORT_DAYS } from "../report-queries";

describe("validateReportRange", () => {
  it("accepts a valid range within 366 days", () => {
    const { range, error } = validateReportRange("2026-01-01", "2026-12-31");
    expect(error).toBeNull();
    expect(range).toEqual({ from: "2026-01-01", to: "2026-12-31" });
  });

  it("rejects when from > to", () => {
    const { range, error } = validateReportRange("2026-12-31", "2026-01-01");
    expect(error).toBe("rangeError");
    expect(range).toBeNull();
  });

  it("rejects when range exceeds MAX_REPORT_DAYS", () => {
    const from = "2025-01-01";
    const to = "2026-01-10"; // > 366 days
    const { range, error } = validateReportRange(from, to);
    expect(error).toBe("rangeTooLarge");
    expect(range).toBeNull();
  });

  it("rejects a range exceeding MAX_REPORT_DAYS", () => {
    // MAX_REPORT_DAYS = 366; adding 367 days must be rejected
    const from = "2026-01-01";
    const toDate = new Date("2026-01-01");
    toDate.setDate(toDate.getDate() + MAX_REPORT_DAYS + 1);
    const to = toDate.toISOString().slice(0, 10);
    const { error } = validateReportRange(from, to);
    expect(error).toBe("rangeTooLarge");
  });

  it("rejects invalid ISO strings", () => {
    expect(validateReportRange("not-a-date", "2026-01-01").error).toBe("rangeError");
    expect(validateReportRange(null, "2026-01-01").error).toBe("rangeError");
    expect(validateReportRange("2026-01-01", null).error).toBe("rangeError");
  });
});
