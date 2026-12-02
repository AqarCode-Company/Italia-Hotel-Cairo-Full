import { describe, expect, it } from "vitest";
import { parseAuditFilters } from "../admin-queries";

describe("parseAuditFilters", () => {
  it("accepts valid table and action", () => {
    const f = parseAuditFilters({ table: "inquiries", action: "UPDATE", page: "2" });
    expect(f.table).toBe("inquiries");
    expect(f.action).toBe("UPDATE");
    expect(f.page).toBe(2);
  });

  it("ignores unknown table and action values", () => {
    const f = parseAuditFilters({ table: "auth.users", action: "TRUNCATE" });
    expect(f.table).toBe("");
    expect(f.action).toBe("");
  });

  it("validates date format", () => {
    const f = parseAuditFilters({ date_from: "2026-01-01", date_to: "not-a-date" });
    expect(f.dateFrom).toBe("2026-01-01");
    expect(f.dateTo).toBeNull();
  });

  it("defaults page to 1 for invalid values", () => {
    expect(parseAuditFilters({ page: "abc" }).page).toBe(1);
    expect(parseAuditFilters({ page: "-5" }).page).toBe(1);
    expect(parseAuditFilters({}).page).toBe(1);
  });
});
