import {
  Bath,
  BedDouble,
  Building2,
  Coffee,
  DoorOpen,
  LampDesk,
  Ruler,
  Snowflake,
  Tv,
  Users,
  type LucideIcon,
} from "lucide-react";
import { getCategoryById, type RoomExtra, type RoomUnit } from "@/data/room-categories";
import { rooms } from "@/data/rooms";
import { publicValue } from "@/data/types";
import { useSiteCopy } from "./site-context-hooks";

export interface RoomFact {
  id: string;
  icon: LucideIcon;
  label: string;
}

const EXTRA_ICONS: Record<RoomExtra, LucideIcon> = { balcony: DoorOpen, desk: LampDesk };

const FEATURE_ICONS: Record<string, LucideIcon> = {
  airConditioning: Snowflake,
  satelliteTv: Tv,
  privateBathroom: Bath,
  electricKettle: Coffee,
  cityView: Building2,
};

/** What a room offers, confirmed facts only: `main` sums it up, `more` is the rest. */
export function useRoomFacts(unit: RoomUnit): { main: RoomFact[]; more: RoomFact[] } {
  const { t } = useSiteCopy("room");
  const source = rooms.find(
    (room) => room.id === getCategoryById(unit.categoryId)?.specSourceRoomId,
  );
  const beds = publicValue(unit.beds);
  const size = source ? publicValue(source.sizeM2) : undefined;

  const main: RoomFact[] = [
    { id: "capacity", icon: Users, label: t(`capacity.${unit.categoryId}`) },
  ];
  if (beds) main.push({ id: "beds", icon: BedDouble, label: t(`beds.${beds}`) });
  if (size) main.push({ id: "size", icon: Ruler, label: t("size", { size }) });

  const more: RoomFact[] = [
    ...unit.extras.map((id) => ({ id, icon: EXTRA_ICONS[id], label: t(`extras.${id}`) })),
    ...(source?.features ?? []).flatMap(({ id, status }) => {
      const icon = FEATURE_ICONS[id];
      if (!source || !icon || status !== "verified") return [];
      return [{ id, icon, label: t(`items.${source.id}.features.${id}`) }];
    }),
  ];

  return { main, more };
}
