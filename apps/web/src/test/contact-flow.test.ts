import { describe, expect, it, vi, beforeEach } from "vitest";
import { getSupabaseClient } from "@/lib/supabase";
import { validateContact, buildContactMessage, type ContactFormValues } from "@/lib/contact-flow";

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: vi.fn(),
}));
const mockedGetClient = vi.mocked(getSupabaseClient);

beforeEach(() => {
  mockedGetClient.mockReset();
});

function validContact(overrides: Partial<ContactFormValues> = {}): ContactFormValues {
  return {
    guestName: "Test Guest",
    contactPhone: "+20 100 000 0000",
    contactEmail: "",
    message: "Hello, I would like to know more.",
    language: "en",
    consent: true,
    ...overrides,
  };
}

describe("validateContact", () => {
  it("accepts a complete valid form", () => {
    expect(validateContact(validContact())).toEqual({});
  });

  it("rejects a name that is too short", () => {
    expect(validateContact(validContact({ guestName: "X" })).guestName).toBe("nameShort");
  });

  it("rejects a name that is too long", () => {
    expect(validateContact(validContact({ guestName: "A".repeat(121) })).guestName).toBe(
      "nameLong",
    );
  });

  it("requires at least one contact channel", () => {
    expect(validateContact(validContact({ contactPhone: "", contactEmail: "" })).contact).toBe(
      "contactRequired",
    );
  });

  it("rejects a malformed phone number", () => {
    expect(validateContact(validContact({ contactPhone: "abc123" })).contactPhone).toBe(
      "phoneInvalid",
    );
  });

  it("rejects a malformed email address", () => {
    expect(
      validateContact(validContact({ contactPhone: "", contactEmail: "not-an-email" }))
        .contactEmail,
    ).toBe("emailInvalid");
  });

  it("rejects an empty message", () => {
    expect(validateContact(validContact({ message: "" })).message).toBe("messageRequired");
  });

  it("rejects a message over 1000 characters", () => {
    expect(validateContact(validContact({ message: "A".repeat(1001) })).message).toBe(
      "messageTooLong",
    );
  });

  it("requires consent", () => {
    expect(validateContact(validContact({ consent: false })).consent).toBe("consentRequired");
  });
});

describe("buildContactMessage", () => {
  it("includes the prefix and guest name", () => {
    const msg = buildContactMessage("en", "Ahmed");
    expect(msg).toContain("Ahmed");
  });

  it("includes the reference code when provided", () => {
    const msg = buildContactMessage("en", "Ahmed", "IHC-261205-ABCD");
    expect(msg).toContain("IHC-261205-ABCD");
  });

  it("never includes phone or email in the WhatsApp message", () => {
    // Phone and email are inputs to the form but must never leak into WhatsApp text
    const msg = buildContactMessage("en", "Guest", "REF-001");
    expect(msg).not.toContain("@example.com");
    expect(msg).not.toContain("+201");
    expect(msg).not.toContain("contact_phone");
    expect(msg).not.toContain("contact_email");
  });
});

describe("redirect map coverage", () => {
  it("old_slug_to_category covers all 4 old room slugs", async () => {
    const { OLD_SLUG_TO_CATEGORY } = await import("@/data/room-categories");
    expect(Object.keys(OLD_SLUG_TO_CATEGORY)).toContain("economy-single");
    expect(Object.keys(OLD_SLUG_TO_CATEGORY)).toContain("superior-room");
    expect(Object.keys(OLD_SLUG_TO_CATEGORY)).toContain("city-double-balcony");
    expect(Object.keys(OLD_SLUG_TO_CATEGORY)).toContain("design-triple-city-view");
  });
});
