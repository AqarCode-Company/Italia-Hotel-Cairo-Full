import { describe, expect, it } from "vitest";
import { validateWifi } from "../wifi";

describe("validateWifi", () => {
  it("accepts a WPA network and an open one", () => {
    expect(validateWifi({ ssid: "Hotel 5G", password: "12345678" })).toEqual({});
    expect(validateWifi({ ssid: "شبكة الفندق", password: null })).toEqual({});
  });

  it("counts the network name in bytes", () => {
    expect(validateWifi({ ssid: "", password: null }).ssid).toBe("ssidInvalid");
    expect(validateWifi({ ssid: "a".repeat(33), password: null }).ssid).toBe("ssidInvalid");
    expect(validateWifi({ ssid: "ش".repeat(17), password: null }).ssid).toBe("ssidInvalid");
  });

  it("never takes an empty or short password for an open network", () => {
    for (const password of ["", "1234567", "a".repeat(64), "كلمةالمرور"]) {
      expect(validateWifi({ ssid: "Hotel", password }).password).toBe("passwordInvalid");
    }
  });
});
