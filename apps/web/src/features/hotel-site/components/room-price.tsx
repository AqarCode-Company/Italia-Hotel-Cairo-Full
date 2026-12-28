import { getCategoryById, type RoomUnit } from "@/data/room-categories";
import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";
import { useRoomPrice } from "../use-room-price";

/** The nightly rate of a room and what it covers, or an invitation to ask. */
export function RoomPrice({ unit, large = false }: { unit: RoomUnit; large?: boolean }) {
  const { t: tRoom } = useSiteCopy("room");
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { money, priceForPlan } = useRoomPrice(locale);
  const price = priceForPlan(getCategoryById(unit.categoryId)?.ratePlanId);

  if (price === undefined) return <p className="font-semibold">{tRoom("priceOnRequest")}</p>;

  return (
    <div>
      <p>
        <span className={cn("font-bold text-primary", large ? "text-3xl" : "text-xl")}>
          {money(price)}
        </span>{" "}
        <span className="text-xs text-muted-foreground">{tRooms("rates.unit")}</span>
      </p>
      {publicValue(hotel.policies.breakfast) === "included" && (
        <p className="mt-1 text-xs text-muted-foreground">{tRoom("breakfastIncluded")}</p>
      )}
    </div>
  );
}
