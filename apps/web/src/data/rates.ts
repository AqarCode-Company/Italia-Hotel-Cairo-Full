import type { Fact } from "./types";

export type RatePlanId = "single" | "double" | "triple";

export interface RatePlan {
  id: RatePlanId;
  guests: 1 | 2 | 3;
  egp: Fact<number>;
  usd: Fact<number>;
}

export const rates: readonly RatePlan[] = [
  {
    id: "single",
    guests: 1,
    egp: { value: 1500, status: "owner" },
    usd: { value: 25, status: "owner" },
  },
  {
    id: "double",
    guests: 2,
    egp: { value: 1800, status: "owner" },
    usd: { value: 35, status: "owner" },
  },
  {
    id: "triple",
    guests: 3,
    egp: { value: 2100, status: "owner" },
    usd: { value: 50, status: "owner" },
  },
];
