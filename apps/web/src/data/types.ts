export type { Locale } from "@/i18n/config";
type Verification = "verified" | "owner" | "unconfirmed";

export interface Fact<T> {
  value: T;
  status: Verification;
}

function isPublishable(status: Verification): status is Exclude<Verification, "unconfirmed"> {
  return status !== "unconfirmed";
}

export function publicValue<T>(fact: Fact<T>): T | undefined {
  return isPublishable(fact.status) ? fact.value : undefined;
}

/**
 * Returns the fact only when it is publishable (verified or owner), so
 * visitor-facing output never leaks unconfirmed claims. Unlike publicValue,
 * this keeps the whole fact (and any extra properties such as `display`)
 * intact so components can render `value`, `display`, etc. safely.
 */
export function publicFact<T extends { status: Verification }>(fact: T): T | undefined {
  return isPublishable(fact.status) ? fact : undefined;
}
