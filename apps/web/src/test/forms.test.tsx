import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ListboxSelect } from "@/components/ui/listbox-select";
import { validateContact } from "@/lib/contact-flow";
import { focusFirstInvalid, toLatinDigits } from "@/lib/forms";
import { buildInquiryPayload, validateInquiry, type InquiryFormValues } from "@/lib/inquiry";

const inquiry: InquiryFormValues = {
  guestName: "ضيف",
  contactPhone: "٠١٠ ١٢٣٤ ٥٦٧٨",
  contactEmail: "guest@example.com",
  checkIn: "2099-03-01",
  checkOut: "2099-03-03",
  guests: 1,
  language: "ar",
  roomId: null,
  nationalityGroup: null,
  arrivalTime: "",
  notes: "",
  consent: true,
};

// jsdom has no layout, so it has no scrollIntoView.
Element.prototype.scrollIntoView = () => {};

describe("form input", () => {
  it("turns Arabic and Persian digits into 0-9 and drops direction marks", () => {
    expect(toLatinDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
    expect(toLatinDigits("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
    expect(toLatinDigits("\u202a+20 100\u202c")).toBe("+20 100");
  });

  it("accepts a phone number typed on an Arabic keyboard", () => {
    expect(validateInquiry(inquiry)).toEqual({});
    expect(buildInquiryPayload(inquiry, "").contact_phone).toBe("010 1234 5678");
    expect(validateContact({ ...inquiry, message: "سؤال" })).toEqual({});
  });

  it("focuses the first field that has an error", async () => {
    render(
      <form aria-label="f">
        <input aria-label="ok" aria-invalid="false" />
        <input aria-label="bad" aria-invalid="true" />
      </form>,
    );
    focusFirstInvalid(screen.getByRole("form"));
    await waitFor(() => expect(screen.getByLabelText("bad")).toHaveFocus());
  });

  it("picks an option with the keyboard only", () => {
    let picked = "";
    render(
      <ListboxSelect
        value="a"
        ariaLabel="rooms"
        onChange={(next) => (picked = next)}
        options={["a", "b", "c"].map((value) => ({ value, label: value }))}
      />,
    );
    const trigger = screen.getByRole("combobox");
    fireEvent.keyDown(trigger, { key: "Enter" });
    fireEvent.keyDown(trigger, { key: "End" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(picked).toBe("c");
  });
});
