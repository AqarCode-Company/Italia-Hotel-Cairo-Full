/**
 * Space under the footer, just enough to scroll it clear of the fixed buttons:
 * - Phones: the bottom navigation bar. The round buttons sit above it, beside
 *   the copyright line, which leaves room for them.
 * - Tablets: the round buttons, which overlap the footer cards.
 * - From xl the buttons sit outside the cards, so only the page margin is left.
 */
export const FLOATING_SAFE_PADDING_BOTTOM =
  "pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-[calc(5rem+env(safe-area-inset-bottom))] xl:pb-6";
