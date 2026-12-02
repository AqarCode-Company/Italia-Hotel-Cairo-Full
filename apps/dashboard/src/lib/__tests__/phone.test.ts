import { describe, expect, it } from "vitest";
import { normalizePhone, buildWhatsAppUrl } from "../phone";

describe("normalizePhone", () => {
  it("accepts + international format", () => {
    expect(normalizePhone("+201112227679")).toEqual({ valid: true, digits: "201112227679" });
    expect(normalizePhone("+20 111 222 7679")).toEqual({ valid: true, digits: "201112227679" });
  });

  it("accepts 00 international format and converts to digits", () => {
    expect(normalizePhone("00201112227679")).toEqual({ valid: true, digits: "201112227679" });
  });

  it("rejects numbers without international prefix", () => {
    expect(normalizePhone("01112227679")).toEqual({ valid: false, digits: "01112227679" });
    expect(normalizePhone("0111 222 7679")).toEqual({ valid: false, digits: "01112227679" });
  });

  it("rejects null and empty", () => {
    expect(normalizePhone(null)).toEqual({ valid: false, digits: "" });
    expect(normalizePhone("")).toEqual({ valid: false, digits: "" });
  });

  it("rejects numbers that are too short after stripping prefix", () => {
    expect(normalizePhone("+12")).toEqual({ valid: false, digits: "12" });
  });
});

describe("buildWhatsAppUrl", () => {
  it("builds correct wa.me URL with encoded message", () => {
    const url = buildWhatsAppUrl("201112227679", "Hello!");
    expect(url).toBe("https://wa.me/201112227679?text=Hello!");
  });
});
