/**
 * Arabic and Persian keyboards type their own digits, and numbers pasted from a contact card can
 * carry invisible direction marks. The database accepts 0-9 only.
 */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, "");
}

/** Moves to the first field with an error once React has drawn the errors. */
export function focusFirstInvalid(form: HTMLFormElement): void {
  requestAnimationFrame(() => {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    // Centred, because the fixed header covers the top of the page.
    field?.scrollIntoView({ block: "center" });
    field?.focus({ preventScroll: true });
  });
}
