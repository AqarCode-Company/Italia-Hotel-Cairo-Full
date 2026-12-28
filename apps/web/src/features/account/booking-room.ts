import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { getUnitPhotos, roomUnits } from "@/data/room-categories";
import type { BookingSummary } from "@/lib/bookings";

type RoomOfBooking = Pick<BookingSummary, "room_id" | "room_label">;

/** The room's name in the reader's language. The stored label is in English. */
export function useBookingRoomName(): (booking: RoomOfBooking) => string {
  const { t } = useSiteCopy("account");
  const { t: tRooms } = useSiteCopy("rooms");
  return ({ room_id, room_label }) =>
    roomUnits.some((unit) => unit.id === room_id)
      ? tRooms(`units.${room_id}`)
      : (room_label ?? t("bookings.anyRoom"));
}

export function bookingPhoto(roomId: string | null) {
  const unit = roomUnits.find((item) => item.id === roomId);
  return unit ? getUnitPhotos(unit).photos[0] : undefined;
}
