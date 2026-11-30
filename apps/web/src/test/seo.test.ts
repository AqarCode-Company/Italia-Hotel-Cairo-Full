import { describe, expect, it } from "vitest";
import { hotel } from "@/data/hotel";
import { getPageSeo } from "@/features/hotel-site/seo";

describe("hotel page SEO resolver", () => {
  it("keeps the current Arabic server head when called with a page key", () => {
    const seo = getPageSeo("rooms", "ar");
    expect(seo.canonicalPath).toBe("/rooms");
    expect(seo.title).toContain(hotel.name);
    expect(seo.description).toBeTruthy();
  });

  it("keeps locale-aware pathname metadata for the client document", () => {
    const seo = getPageSeo("/rooms", "en");
    expect(seo.canonicalPath).toBe("/rooms");
    expect(seo.title).toBe("Rooms | Italia Hotel Cairo");
  });

  it("returns localized room metadata only for published room slugs", () => {
    expect(getPageSeo("/rooms/superior-room", "en").title).toBe(
      "Superior Room | Italia Hotel Cairo",
    );
    expect(getPageSeo("/rooms/economy-single", "en").canonicalPath).toBe("/");
  });
});
