import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  hotelPageHead,
  hotelPaths,
  categoryPageHead,
  type HotelPageKey,
} from "@/features/hotel-site/page-head";

const pages: HotelPageKey[] = [
  "home",
  "rooms",
  "amenities",
  "location",
  "reviews",
  "faq",
  "booking",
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
    expect(hotelPageHead("booking", "en").meta[0]?.title).toBe(
      "Booking inquiry | Italia Hotel Cairo",
    );
  });

  it("gives category detail pages their own canonical URL", () => {
    for (const cat of ["single", "double", "triple"] as const) {
      const head = categoryPageHead(cat, "en");
      expect(head.links[0]).toEqual({ rel: "canonical", href: `/rooms/${cat}` });
    }
  });

  it("leaves the canonical address to each page, not to the layouts around it", () => {
    // Links of nested routes add up, so one in a layout gives every page two.
    const root = readFileSync("src/routes/__root.tsx", "utf8");
    const rooms = readFileSync("src/routes/rooms.tsx", "utf8");
    expect(root).not.toContain('rel: "canonical"');
    expect(rooms).not.toContain("head:");
  });
});
