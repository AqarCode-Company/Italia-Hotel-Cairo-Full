import { rates } from "@/data/rates";
import type { PublishedRoom } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { formatCurrencyForLocale, getCurrencyForLocale, type Locale } from "@/i18n/config";

export function useRoomPrice(locale: Locale) {
  const currencyKey = getCurrencyForLocale(locale);
  const money = (amount: number) => formatCurrencyForLocale(amount, locale);
  const priceForPlan = (planId: string | undefined): number | undefined => {
    if (!planId) return undefined;
    const rate = rates.find((plan) => plan.id === planId);
    return rate ? publicValue(rate[currencyKey]) : undefined;
  };
  const priceForRoom = (room: PublishedRoom): number | undefined => priceForPlan(room.ratePlanId);
  return { currencyKey, money, priceForPlan, priceForRoom };
}
