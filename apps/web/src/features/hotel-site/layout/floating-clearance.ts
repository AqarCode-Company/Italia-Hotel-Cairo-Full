/**
 * Shared bottom clearance matching the fixed floating UI footprint:
 * - Mobile (<md): floating nav + WhatsApp/back-to-top stack (~8.5rem + safe-area)
 * - Desktop (md+): floating WhatsApp/back-to-top buttons (~4.5rem + safe-area)
 */
export const FLOATING_SAFE_PADDING_BOTTOM =
  "pb-[calc(9.5rem+env(safe-area-inset-bottom))] md:pb-[calc(5.5rem+env(safe-area-inset-bottom))]";

export const HERO_SCROLL_PILL_BOTTOM = "bottom-[calc(5.5rem+env(safe-area-inset-bottom))]";
