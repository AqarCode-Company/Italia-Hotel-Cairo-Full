/**
 * Phone normalisation for the WhatsApp reply button.
 *
 * Rules (no country code guessing):
 *   - Strip all characters except digits and a leading +.
 *   - If the result starts with + → international format → valid.
 *   - If it starts with 00  → replace 00 with + → valid.
 *   - Otherwise (no prefix)  → cannot build a wa.me link safely.
 */

export interface PhoneResult {
  valid: boolean;
  /** Digits only, no +, for use in wa.me/<digits> */
  digits: string;
}

export function normalizePhone(raw: string | null | undefined): PhoneResult {
  if (!raw) return { valid: false, digits: "" };

  // Keep only digits and +, then trim
  const stripped = raw.replace(/[^0-9+]/g, "").trim();

  if (stripped.startsWith("+")) {
    const digits = stripped.slice(1);
    return { valid: digits.length >= 6, digits };
  }

  if (stripped.startsWith("00")) {
    const digits = stripped.slice(2);
    return { valid: digits.length >= 6, digits };
  }

  // No international prefix — cannot safely build wa.me link
  return { valid: false, digits: stripped };
}

export function buildWhatsAppUrl(digits: string, message: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
