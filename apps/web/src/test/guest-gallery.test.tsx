import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guestPhotos } from "@/data/guest-photos";
import { GuestGallery } from "@/features/hotel-site/sections/guest-gallery";

const motion = vi.hoisted(() => ({ inView: true, reduced: false }));

vi.mock("framer-motion", async (load) => ({
  ...(await load<object>()),
  useInView: () => motion.inView,
  useReducedMotion: () => motion.reduced,
}));

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "en",
    t: (key: string, values?: { photo?: string }) => values?.photo ?? key,
  }),
}));

const cards = () => screen.getAllByRole("button").filter((b) => b.hasAttribute("aria-current"));
/** The photo each card shows, by its label. */
const shown = () => cards().map((card) => card.getAttribute("aria-label"));
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  motion.inView = true;
  motion.reduced = false;
  HTMLImageElement.prototype.decode = () => Promise.resolve();
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(HTMLImageElement.prototype, "decode");
});

describe("GuestGallery", () => {
  it("swaps a card into the centre without remounting or reloading its photo", () => {
    const { container } = render(<GuestGallery />);
    const card = cards()[3]!;
    const images = [...container.querySelectorAll("img")];
    const sizes = images.map((image) => image.sizes);
    expect(card).toHaveAttribute("aria-current", "false");

    fireEvent.click(card);

    expect(card).toHaveAttribute("aria-current", "true");
    expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(1);
    expect([...container.querySelectorAll("img")]).toEqual(images);
    expect(images.map((image) => image.sizes)).toEqual(sizes);
  });

  it("changes one side every five seconds and never the centre", async () => {
    render(<GuestGallery />);
    const seen = new Set(shown());

    for (let round = 0; round < 30; round += 1) {
      const before = shown();
      await wait(5000);
      const after = shown();
      const changed = after.flatMap((label, card) => (label === before[card] ? [] : [card]));

      expect([
        [1, 2, 3],
        [4, 5, 6],
      ]).toContainEqual(changed);
      expect(new Set(after).size).toBe(7);
      after.forEach((label) => seen.add(label));
    }
    expect(seen.size).toBe(guestPhotos.length);
  });

  it("keeps the photo a visitor moved to the centre", async () => {
    render(<GuestGallery />);
    const card = cards()[5]!;
    fireEvent.click(card);
    const label = card.getAttribute("aria-label");
    await wait(60_000);
    expect(card).toHaveAttribute("aria-label", label);
  });

  it("stops when asked, off screen, and for visitors who prefer less motion", async () => {
    const { unmount } = render(<GuestGallery />);
    const before = shown();
    fireEvent.click(screen.getByRole("button", { name: "guestGallery.pause" }));
    await wait(20_000);
    expect(shown()).toEqual(before);
    unmount();

    motion.inView = false;
    const offScreen = render(<GuestGallery />);
    await wait(20_000);
    expect(shown()).toEqual(before);
    offScreen.unmount();

    motion.inView = true;
    motion.reduced = true;
    render(<GuestGallery />);
    await wait(20_000);
    expect(shown()).toEqual(before);
    fireEvent.click(screen.getByRole("button", { name: "guestGallery.play" }));
    await wait(5000);
    expect(shown()).not.toEqual(before);
  });
});
