import { describe, expect, it } from "vitest";
import { getT } from "@/i18n";
import { excludedFakeClaims } from "@/data/amenities";
import { getPublishedFaq } from "@/data/faq";
import { gallery, logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { ratings } from "@/data/reviews";
import { rooms } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { getPublishedAmenities, getPublishedRooms } from "@/lib/published";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHotelJsonLd,
  buildRoomJsonLd,
} from "@/lib/structured-data";

describe("public hotel content", () => {
  it("keeps unconfirmed room types and capacities out of the visitor-facing list", () => {
    expect(getPublishedRooms().map((room) => room.id)).toEqual([
      "superior-room",
      "design-triple-city-view",
    ]);
    expect(
      publicValue(getPublishedRooms()[0]?.sleeps ?? { value: null, status: "unconfirmed" }),
    ).toBe(1);
    const triple = getPublishedRooms().find((room) => room.id === "design-triple-city-view");
    expect(triple?.sleeps.status).toBe("unconfirmed");
    expect(triple ? publicValue(triple.sleeps) : null).toBeUndefined();
  });

  it("does not publish unconfirmed checkout or postal-code details in Hotel structured data", () => {
    const schema = buildHotelJsonLd("en");
    const address = schema["address"] as Record<string, unknown>;
    expect("checkOutTime" in schema).toBe(false);
    expect("postalCode" in address).toBe(false);
    expect(schema["checkInTime"]).toBe("14:00");
  });

  it("keeps owner-only and explicitly excluded amenities out of published content", () => {
    const publishedLabels = getPublishedAmenities().map((amenity) =>
      getT("en", "amenities")(`items.${amenity.id}`).toLowerCase(),
    );
    expect(getPublishedAmenities().every((amenity) => amenity.status === "confirmed")).toBe(true);
    expect(
      excludedFakeClaims.some((claim) => publishedLabels.some((label) => label.includes(claim))),
    ).toBe(false);
  });

  it("keeps unconfirmed policy questions out of visitor-facing FAQs and FAQ schema", () => {
    const visibleQuestions = getPublishedFaq().map((item) =>
      getT("en", "faq")(`items.${item.id}.q`).toLowerCase(),
    );
    const schema = buildFaqJsonLd("en");
    const entities = schema["mainEntity"] as Array<{ name: string }>;
    expect(visibleQuestions.some((question) => question.includes("parking"))).toBe(false);
    expect(entities.some((item) => item.name.toLowerCase().includes("parking"))).toBe(false);
    expect(entities.every((item) => !item.name.toLowerCase().includes("check-out"))).toBe(true);
  });

  it("uses the requested today-rate language and never invents room prices", () => {
    expect(getT("en", "room")("priceOnRequest")).toBe("Ask for today's rate");
    expect(rooms.every((room) => room.priceFrom === null)).toBe(true);
  });

  it("builds an encoded WhatsApp inquiry link with the supplied contact number", () => {
    expect(buildWhatsAppLink(hotel.contact.whatsapp.value, "Hello Italia Hotel Cairo")).toBe(
      "https://wa.me/201030909222?text=Hello%20Italia%20Hotel%20Cairo",
    );
  });

  it("publishes the supplied verified headline ratings", () => {
    expect(ratings.find((rating) => rating.platform === "Google")?.score).toBe(4.4);
    expect(ratings.find((rating) => rating.platform === "Google")?.reviewCount).toBe(52);
    expect(ratings.find((rating) => rating.platform === "Booking.com")?.score).toBe(8.8);
  });

  it("uses only local image files and no remote hotlinks", () => {
    expect(gallery.length).toBeGreaterThanOrEqual(12);
    expect(new Set(gallery.map((image) => image.key)).size).toBe(gallery.length);
    expect(
      [...gallery.map((image) => image.url), logo.url].every((url) => url.startsWith("/images/")),
    ).toBe(true);
    expect(
      [...gallery.map((image) => image.url), logo.url].some((url) => url.startsWith("http")),
    ).toBe(false);
  });

  it("builds room and breadcrumb schema from published data only", () => {
    const room = getPublishedRooms()[1];
    if (!room) throw new Error("Expected a published room for schema testing");
    const schema = buildRoomJsonLd(room, "en", "https://example.test");
    expect(schema["@type"]).toBe("HotelRoom");
    expect(schema["url"]).toBe("https://example.test/rooms/design-triple-city-view");
    expect(JSON.stringify(schema)).not.toContain("price");
    expect(schema["occupancy"]).toBeUndefined();

    const breadcrumbs = buildBreadcrumbJsonLd(
      "en",
      "/rooms/design-triple-city-view",
      "https://example.test",
    );
    const items = breadcrumbs["itemListElement"] as Array<{ name: string; item: string }>;
    expect(items.map((item) => item.item)).toEqual([
      "https://example.test/",
      "https://example.test/rooms",
      "https://example.test/rooms/design-triple-city-view",
    ]);
    expect(items[2]?.name).toBe("Design Triple Room, City View");
  });
});
