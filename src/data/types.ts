export type Locale = "en" | "ar";
export type Verification = "verified" | "owner" | "unconfirmed";

export interface Fact<T> {
  value: T;
  status: Verification;
}

export interface LocalizedText {
  en: string;
  ar: string;
}

export function isPublishable(
  status: Verification,
): status is Exclude<Verification, "unconfirmed"> {
  return status !== "unconfirmed";
}

export function publicValue<T>(fact: Fact<T>): T | undefined {
  return isPublishable(fact.status) ? fact.value : undefined;
}
