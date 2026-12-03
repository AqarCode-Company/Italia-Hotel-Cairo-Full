/**
 * Safe search-string sanitiser for PostgREST `or()` filters.
 *
 * PostgREST's `or()` takes a raw filter string where commas, parentheses,
 * backslashes, percent and asterisk could inject extra conditions or change
 * the query semantics. We strip those characters entirely before embedding
 * the value, and cap the length at 80 characters.
 *
 * Unit tests live in src/lib/__tests__/search.test.ts.
 */

const DANGEROUS = /[,()\\%*]/g;
const MAX_LEN = 80;

export function sanitizeSearch(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(DANGEROUS, "").slice(0, MAX_LEN).trim();
}

/** Returns true when the string contains no characters we strip. */
export function isSearchSafe(raw: string): boolean {
  return raw === sanitizeSearch(raw);
}
