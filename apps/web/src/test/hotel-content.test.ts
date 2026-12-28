import { describe, expect, it } from "vitest";
import { excludedFakeClaims, getConfirmedAmenities } from "@/data/amenities";
import { getPublishedFaq } from "@/data/faq";
import { gallery, logo } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { rates } from "@/data/rates";
import { team } from "@/data/team";
import { policyPages, showTeam } from "@/data/policies";
import { getPageSeo } from "@/features/hotel-site/seo";
import { getT } from "@/i18n";
import { getPolicyPage, getPublishedPolicies } from "@/lib/published";
import { ratings } from "@/data/reviews";
import { rooms } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { getPublishedRooms } from "@/lib/published";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHotelJsonLd,
  buildRoomJsonLd,
} from "@/lib/structured-data";

describe("public hotel content", () => {
  it("keeps unconfirmed room types and sizes out of the visitor-facing list", () => {
    expect(getPublishedRooms().map((room) => room.id)).toEqual([
      "superior-room",
      "design-triple-city-view",
    ]);
    expect(
      publicValue(getPublishedRooms()[0]?.sleeps ?? { value: null, status: "unconfirmed" }),
    ).toBe(1);
    const triple = getPublishedRooms().find((room) => room.id === "design-triple-city-view");
    expect(triple ? publicValue(triple.sleeps) : null).toBe(3);
    expect(triple ? publicValue(triple.sizeM2) : null).toBeUndefined();
  });

  it("publishes owner-confirmed check-in, checkout and room count with schema key casing", () => {
    const schema = buildHotelJsonLd("en");
    const address = schema["address"] as Record<string, unknown>;
    expect(schema["checkoutTime"]).toBe("12:00");
    expect("checkOutTime" in schema).toBe(false);
    expect("postalCode" in address).toBe(false);
    expect(schema["checkinTime"]).toBe("14:00");
    expect("checkInTime" in schema).toBe(false);
    expect(schema["numberOfRooms"]).toBe(5);
    expect("paymentAccepted" in schema).toBe(false);
    expect(schema["sameAs"]).toBe(hotel.geo.mapsUrl);
  });

  it("keeps owner-only and explicitly excluded amenities out of published content", () => {
    const publishedLabels = getConfirmedAmenities().map((amenity) =>
      getT("en", "amenities")(`items.${amenity.id}`).toLowerCase(),
    );
    expect(getConfirmedAmenities().every((amenity) => amenity.status === "confirmed")).toBe(true);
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
    expect(entities.some((item) => item.name.toLowerCase().includes("check-out"))).toBe(true);
  });

  it("keeps rates separate from room types and preserves today's rate prompt", () => {
    expect(getT("en", "room")("priceOnRequest")).toBe("Ask for today's rate");
    expect(rooms.every((room) => room.priceFrom === null)).toBe(true);
    expect(rates).toHaveLength(3);
    expect(rates.every((rate) => rate.egp.status === "owner" && rate.usd.status === "owner")).toBe(
      true,
    );
    expect(rates.map(({ egp, usd }) => [egp.value, usd.value])).toEqual([
      [1500, 25],
      [1800, 35],
      [2100, 50],
    ]);
  });

  it("builds an encoded WhatsApp inquiry link with the supplied contact number", () => {
    expect(buildWhatsAppLink(hotel.contact.whatsapp.value, "Hello Italia Hotel Cairo")).toBe(
      "https://wa.me/201112227679?text=Hello%20Italia%20Hotel%20Cairo",
    );
    expect(hotel.contact.phone.value).toBe("+201030909222");
  });

  it("keeps owner content statuses and unresolved cancellation terms explicit", () => {
    expect(hotel.checkOut.status).toBe("owner");
    expect(hotel.numberOfRooms.status).toBe("owner");
    expect(hotel.social.facebook.status).toBe("owner");
    expect(hotel.social.facebook.value).toBe(
      "https://www.facebook.com/profile.php?id=61576867114795",
    );
    expect(hotel.contact.whatsapp.value).toBe("+201112227679");
    expect(team.every((member) => member.name.status === "owner")).toBe(true);
    expect(
      getPublishedFaq().some((item) => item.id === "smoking" && item.status === "verified"),
    ).toBe(true);
    expect(hotel.policies.breakfast).toEqual({ value: "included", status: "owner" });
    expect(hotel.policies.children).toEqual({ value: "not_allowed", status: "owner" });
    for (const id of ["children", "check-out", "payment", "smoking", "cancellation"])
      expect(getPublishedFaq().some((item) => item.id === id && item.status === "verified")).toBe(
        true,
      );
    expect(showTeam).toBe(false);
    const cancellation = policyPages.find((page) => page.id === "cancellation");
    expect(cancellation?.status).toBe("confirmed");
    const statuses = Object.fromEntries(
      cancellation?.sections.flatMap((section) =>
        section.items.map((item) => [item.id, item.status]),
      ) ?? [],
    );
    for (const id of ["free-window", "late-window", "payment-methods"])
      expect(statuses[id]).toBe("confirmed");
    for (const id of [
      "late-charge",
      "no-show-charge",
      "change-window",
      "deposit-amount",
      "refund-method",
      "refund-window",
      "force-majeure-rule",
    ])
      expect(statuses[id]).toBe("draft");
    expect(getPolicyPage("cancellation")?.sections.map((section) => section.id)).toEqual([
      "free",
      "late",
      "deposit",
    ]);
    expect(JSON.stringify([policyPages, hotel.policies])).not.toContain("parking");
    const hotelPolicies = policyPages.find((page) => page.id === "hotel-policies");
    expect(
      hotelPolicies?.sections.find((section) => section.id === "smoking")?.items[0]?.status,
    ).toBe("confirmed");
    const booking = policyPages.find((page) => page.id === "how-to-book");
    expect(booking?.sections.find((section) => section.id === "pay")?.items[0]?.status).toBe(
      "confirmed",
    );
  });

  it("publishes the supplied verified headline ratings", () => {
    expect(ratings.find((rating) => rating.platform === "Google")?.score).toBe(4.2);
    expect(ratings.find((rating) => rating.platform === "Google")?.reviewCount).toBe(53);
    expect(ratings.find((rating) => rating.platform === "Booking.com")?.score).toBe(7.2);
    // Not re-read from TripAdvisor, and a republished score disagrees.
    expect(ratings.find((rating) => rating.platform === "TripAdvisor")?.status).toBe("unconfirmed");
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
    expect(new Set(gallery.map((image) => image.url)).size).toBe(gallery.length);
  });

  it("builds room and breadcrumb schema from published data only", () => {
    const room = getPublishedRooms()[1];
    if (!room) throw new Error("Expected a published room for schema testing");
    const schema = buildRoomJsonLd(room, "en", "https://example.test");
    expect(schema["@type"]).toBe("HotelRoom");
    expect(schema["url"]).toBe("https://example.test/rooms/design-triple-city-view");
    expect(JSON.stringify(schema)).not.toContain("price");
    expect(schema["occupancy"]).toMatchObject({ value: 3 });
    expect(JSON.stringify(schema)).not.toContain("floorSize");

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

describe("published policy pages", () => {
  const pages = getPublishedPolicies();

  it("never publishes a draft item or an empty section", () => {
    for (const page of pages) {
      expect(page.sections.length).toBeGreaterThan(0);
      for (const section of page.sections) {
        expect(section.hasBody || section.items.length > 0).toBe(true);
        expect(section.items.every((item) => item.status === "confirmed")).toBe(true);
      }
    }
  });

  it("has a title and text, and no unfinished wording, for all it publishes", () => {
    for (const locale of ["ar", "en"] as const) {
      for (const page of pages) {
        const t = getT(locale, page.namespace);
        const base = `pages.${page.id}`;
        const keys = [`${base}.title`, `${base}.description`, `${base}.intro`];
        for (const section of page.sections) {
          const key = `${base}.sections.${section.id}`;
          if (section.hasBody) keys.push(`${key}.title`, `${key}.body`);
          for (const item of section.items) {
            keys.push(`${key}.items.${item.id}.label`);
            if (item.value?.kind === "i18n") keys.push(`${key}.items.${item.id}.value`);
          }
        }
        for (const key of keys) {
          const text = t(key);
          expect(text).not.toBe(key);
          expect(text).not.toMatch(/\[|pending|awaiting|\u0645\u0633\u0648\u062f\u0629/i);
        }
      }
    }
  });

  it("indexes every published policy page and keeps other pages' own titles", () => {
    for (const page of pages) expect(getPageSeo(page.path, "en").noindex).toBe(false);
    expect(getPageSeo("/rooms", "en").title).toContain("Rooms");
  });
});
