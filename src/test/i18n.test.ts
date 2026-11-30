import { describe, expect, it } from "vitest";
import { getMessages } from "@/i18n";

function keyPaths(value: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return child && typeof child === "object" && !Array.isArray(child)
      ? keyPaths(child as Record<string, unknown>, path)
      : [path];
  });
}

describe("translation resources", () => {
  it("keeps English and Arabic key sets identical", () => {
    expect(keyPaths(getMessages("ar")).sort()).toEqual(keyPaths(getMessages("en")).sort());
  });
});
