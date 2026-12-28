import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import {
  buildInquiryPayload,
  submitInquiry,
  validateInquiry,
  type InquiryFormValues,
} from "@/lib/inquiry";
import { runBookingFlow } from "@/lib/booking-flow";
import { buildBookingMessage } from "@/lib/whatsapp";
import { formatDateForMessage } from "@/lib/booking-dates";

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: vi.fn(),
}));

const authClient = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/lib/auth/browser-client", () => ({
  getAuthBrowserClient: () => authClient.current,
}));

const mockedGetClient = vi.mocked(getSupabaseClient);

function validValues(overrides: Partial<InquiryFormValues> = {}): InquiryFormValues {
  return {
    guestName: "Test Guest",
    contactPhone: "+20 100 000 0000",
    contactEmail: "guest@example.com",
    checkIn: "2027-03-01",
    checkOut: "2027-03-03",
    guests: 2,
    language: "en",
    roomId: null,
    nationalityGroup: "foreign",
    arrivalTime: "after 9 pm",
    notes: "Quiet room please",
    consent: true,
    ...overrides,
  };
}

beforeEach(() => {
  mockedGetClient.mockReset();
  authClient.current = null;
});

describe("formatDateForMessage", () => {
  it("formats English dates without a timezone off-by-one", () => {
    expect(formatDateForMessage("2026-12-05", "en")).toBe("5 Dec 2026");
    expect(formatDateForMessage("2026-01-01", "en")).toBe("1 Jan 2026");
  });

  it("formats Arabic dates in Arabic script", () => {
    expect(formatDateForMessage("2026-12-05", "ar")).toContain("ديسمبر");
    expect(formatDateForMessage("2026-12-05", "ar")).toContain("٢٠٢٦");
  });

  it("returns the input unchanged when it is not a valid ISO date", () => {
    expect(formatDateForMessage("not-a-date", "en")).toBe("not-a-date");
  });
});

describe("validateInquiry", () => {
  it("accepts a complete inquiry", () => {
    expect(validateInquiry(validValues())).toEqual({});
  });

  it("rejects a name that is too short", () => {
    expect(validateInquiry(validValues({ guestName: "A" })).guestName).toBe("nameShort");
  });

  it("requires both a phone number and an email address", () => {
    expect(validateInquiry(validValues({ contactPhone: "" })).contactPhone).toBe("missingPhone");
    expect(validateInquiry(validValues({ contactEmail: "" })).contactEmail).toBe("missingEmail");
    expect(validateInquiry(validValues({ contactPhone: "", contactEmail: "" }))).toEqual(
      expect.objectContaining({ contactPhone: "missingPhone", contactEmail: "missingEmail" }),
    );
  });

  it("rejects a malformed phone number", () => {
    expect(validateInquiry(validValues({ contactPhone: "abc" })).contactPhone).toBe("phoneInvalid");
  });

  it("rejects a malformed email", () => {
    expect(validateInquiry(validValues({ contactEmail: "a@b" })).contactEmail).toBe("emailInvalid");
  });

  it("rejects a check-in in the past", () => {
    expect(validateInquiry(validValues({ checkIn: "2020-01-01" })).checkIn).toBe("datePast");
  });

  it("rejects a check-out before the check-in", () => {
    expect(validateInquiry(validValues({ checkOut: "2027-03-01" })).checkOut).toBe("dateOrder");
  });

  it("rejects stays over 365 nights", () => {
    expect(validateInquiry(validValues({ checkOut: "2028-03-01" })).checkOut).toBe("stayTooLong");
  });

  it("rejects guests outside the 1..20 sanity bound", () => {
    expect(validateInquiry(validValues({ guests: 25 })).guests).toBe("guestsRange");
    expect(validateInquiry(validValues({ guests: 0 })).guests).toBe("guestsRange");
  });

  it("requires the consent checkbox", () => {
    expect(validateInquiry(validValues({ consent: false })).consent).toBe("consentRequired");
  });

  it("caps notes and arrival time length", () => {
    expect(validateInquiry(validValues({ notes: "x".repeat(1001) })).notes).toBe("notesTooLong");
    expect(validateInquiry(validValues({ arrivalTime: "x".repeat(41) })).arrivalTime).toBe(
      "arrivalTooLong",
    );
  });
});

describe("buildInquiryPayload", () => {
  it("mirrors the SQL payload keys and the honeypot value", () => {
    const payload = buildInquiryPayload(validValues(), "bot-spam");
    expect(payload.guest_name).toBe("Test Guest");
    expect(payload.contact_phone).toBe("+20 100 000 0000");
    expect(payload.contact_email).toBe("guest@example.com");
    expect(payload.guests).toBe("2");
    expect(payload.consent).toBe("true");
    expect(payload.consent_version).toBe("v1");
    expect(payload.website).toBe("bot-spam");
  });

  it("sends a room type as a label, because the database accepts exact rooms only", () => {
    const payload = buildInquiryPayload(validValues({ roomLabel: "Double" }), "");
    expect(payload.room_id).toBeNull();
    expect(payload.room_label).toBe("Double");
    expect(buildInquiryPayload(validValues({ roomId: "double-1" }), "").room_label).toBeNull();
  });

  it("sends the honeypot only in the payload, never in the WhatsApp text", () => {
    const message = buildBookingMessage("en", {
      guestName: "Test Guest",
      checkIn: "2027-03-01",
      guests: 2,
    });
    expect(message).not.toContain("website");
    expect(message).not.toContain("bot-spam");
  });
});

describe("submitInquiry", () => {
  it("reports unavailable when the client is not configured", async () => {
    mockedGetClient.mockReturnValue(null);
    const result = await submitInquiry(buildInquiryPayload(validValues(), ""));
    expect(result).toEqual({ ok: false, reason: "unavailable" });
  });

  it("returns the reference code on success", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: "IHC-270301-ABCD", error: null }),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await submitInquiry(buildInquiryPayload(validValues(), ""));
    expect(result).toEqual({ ok: true, referenceCode: "IHC-270301-ABCD" });
  });

  it("maps a rate_limited database error", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "rate_limited" } }),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await submitInquiry(buildInquiryPayload(validValues(), ""));
    expect(result).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("maps a thrown fetch failure to network", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockRejectedValue(new Error("TimeoutError")),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await submitInquiry(buildInquiryPayload(validValues(), ""));
    expect(result).toEqual({ ok: false, reason: "network" });
  });

  it("uses the provided client instead of the anonymous one", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: "IHC-270301-ABCD", error: null });
    const result = await submitInquiry(buildInquiryPayload(validValues(), ""), {
      rpc,
    } as unknown as SupabaseClient);
    expect(rpc).toHaveBeenCalledWith("submit_inquiry", expect.any(Object));
    expect(result).toEqual({ ok: true, referenceCode: "IHC-270301-ABCD" });
  });
});

describe("runBookingFlow", () => {
  it("returns inline issues instead of submitting when validation fails", async () => {
    const result = await runBookingFlow(
      "en",
      { ...validValues({ consent: false }), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(result.issues.consent).toBe("consentRequired");
    expect(result.whatsappUrl).toBeUndefined();
  });

  it("includes the reference code and readable dates in the WhatsApp URL on success", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: "IHC-270301-ABCD", error: null }),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(result.referenceCode).toBe("IHC-270301-ABCD");
    expect(result.rateLimited).toBe(false);
    const decoded = decodeURIComponent(result.whatsappUrl ?? "");
    expect(decoded).toContain("IHC-270301-ABCD");
    expect(decoded).toContain("1 Mar 2027");
    expect(decoded).toContain("3 Mar 2027");
    expect(decoded).toContain("wa.me/201112227679");
  });

  it("falls back to a working WhatsApp URL without a code when Supabase is missing", async () => {
    mockedGetClient.mockReturnValue(null);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(result.referenceCode).toBeUndefined();
    expect(result.rateLimited).toBe(false);
    const decoded = decodeURIComponent(result.whatsappUrl ?? "");
    expect(decoded).toContain("wa.me/201112227679");
    expect(decoded).toContain("Hello Italia Hotel Cairo");
    expect(decoded).not.toContain("Reference");
  });

  it("keeps the WhatsApp URL available when rate limited", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "rate_limited" } }),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(result.rateLimited).toBe(true);
    expect(result.referenceCode).toBeUndefined();
    expect(result.whatsappUrl).toContain("wa.me/201112227679");
  });

  it("falls back to WhatsApp when the network fails", async () => {
    mockedGetClient.mockReturnValue({
      rpc: vi.fn().mockRejectedValue(new Error("abort")),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(result.referenceCode).toBeUndefined();
    expect(result.whatsappUrl).toContain("wa.me/201112227679");
  });

  it("submits with the signed-in client when auth is configured", async () => {
    const authRpc = vi.fn().mockResolvedValue({ data: "IHC-270301-AAAA", error: null });
    authClient.current = { rpc: authRpc };
    mockedGetClient.mockReturnValue({
      rpc: vi.fn(),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(authRpc).toHaveBeenCalledTimes(1);
    expect(mockedGetClient).not.toHaveBeenCalled();
    expect(result.referenceCode).toBe("IHC-270301-AAAA");
  });

  it("retries once anonymously when the signed-in submission fails", async () => {
    authClient.current = {
      rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "jwt expired" } }),
    };
    const anonRpc = vi.fn().mockResolvedValue({ data: "IHC-270301-BBBB", error: null });
    mockedGetClient.mockReturnValue({
      rpc: anonRpc,
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const result = await runBookingFlow(
      "en",
      { ...validValues(), roomName: "Superior Room", nights: 2 },
      "",
    );
    expect(anonRpc).toHaveBeenCalledTimes(1);
    expect(result.referenceCode).toBe("IHC-270301-BBBB");
  });
});
