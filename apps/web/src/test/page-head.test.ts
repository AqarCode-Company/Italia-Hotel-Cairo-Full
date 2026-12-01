import { describe, expect, it } from "vitest";
import {
  hotelPageHead,
  hotelPaths,
  roomPageHead,
  type HotelPageKey,
} from "@/features/hotel-site/page-head";

const pages: HotelPageKey[] = [
  "home",
  "rooms",
  "amenities",
  "gallery",
  "location",
  "reviews",
  "faq",
  "contact",
];

describe("hotel page metadata", () => {
  it("gives every dedicated page a unique title and description", () => {
    const heads = pages.map((page) => hotelPageHead(page));
    const titles = heads.map((head) => head.meta[0]?.title);
    const descriptions = heads.map((head) => head.meta[1]?.content);

    expect(new Set(titles).size).toBe(pages.length);
    expect(new Set(descriptions).size).toBe(pages.length);
  });

  it("keeps canonical and language alternate URLs on the same dedicated page", () => {
    for (const page of pages) {
      const head = hotelPageHead(page);
      expect(head.links).toEqual([
        { rel: "canonical", href: hotelPaths[page] },
        { rel: "alternate", hrefLang: "ar", href: `${hotelPaths[page]}?lang=ar` },
        { rel: "alternate", hrefLang: "en", href: `${hotelPaths[page]}?lang=en` },
        { rel: "alternate", hrefLang: "x-default", href: `${hotelPaths[page]}?lang=ar` },
      ]);
    }
  });

  it("localizes server-rendered page metadata when the visitor locale is English", () => {
    expect(hotelPageHead("home", "en").meta[0]?.title).toBe(
      "Italia Hotel Cairo | Boutique Stay in Downtown Cairo",
    );
    expect(hotelPageHead("rooms", "en").meta[0]?.title).toBe("Rooms | Italia Hotel Cairo");
    expect(roomPageHead("superior-room", "en")?.meta[0]?.title).toBe(
      "Superior Room | Italia Hotel Cairo",
    );
  });

  it("gives published room detail pages their own metadata and hides unpublished slugs", () => {
    const head = roomPageHead("superior-room");
    expect(head?.links[0]).toEqual({ rel: "canonical", href: "/rooms/superior-room" });
    expect(head?.meta[0]?.title).toContain("غرفة سوبيريور");
    expect(roomPageHead("economy-single")).toBeNull();
  });
});
