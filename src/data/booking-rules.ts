export interface BookingRules {
  /**
   * Owner-confirmed maximum days in advance a booking may be requested.
   * null = no owner-confirmed limit; the UI uses a technical calendar horizon only.
   */
  maxAdvanceDays: number | null;
  /**
   * Owner-confirmed maximum stay length in nights.
   * null = no owner-confirmed limit; nothing is enforced or shown to visitors.
   */
  maxStayNights: number | null;
}

/**
 * Booking constraints. Only owner-confirmed values may be set here. The
 * technical calendar horizon is handled in the date picker and is never exposed
 * as a hotel policy.
 */
export const bookingRules: BookingRules = {
  maxAdvanceDays: null,
  maxStayNights: null,
};
