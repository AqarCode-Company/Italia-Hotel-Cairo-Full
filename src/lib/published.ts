import { getConfirmedAmenities } from "@/data/amenities";
import { rooms } from "@/data/rooms";

export function getPublishedRooms() {
  return rooms.filter((room) => room.status === "verified");
}

export function getPublishedAmenities() {
  return getConfirmedAmenities();
}
