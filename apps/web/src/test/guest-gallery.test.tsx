import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GuestGallery } from "@/features/hotel-site/sections/guest-gallery";

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "en",
    t: (key: string, values?: { photo?: string }) => values?.photo ?? key,
  }),
}));

describe("GuestGallery", () => {
  it("swaps a card into the centre without remounting or reloading its photo", () => {
    const { container } = render(<GuestGallery />);
    const card = screen.getAllByRole("button")[3]!;
    const images = [...container.querySelectorAll("img")];
    const sizes = images.map((image) => image.sizes);
    expect(card).toHaveAttribute("aria-current", "false");

    fireEvent.click(card);

    expect(card).toHaveAttribute("aria-current", "true");
    expect(container.querySelectorAll('[aria-current="true"]')).toHaveLength(1);
    expect([...container.querySelectorAll("img")]).toEqual(images);
    expect(images.map((image) => image.sizes)).toEqual(sizes);
  });
});
