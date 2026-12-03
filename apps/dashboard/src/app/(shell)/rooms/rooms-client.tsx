"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { cn } from "@/lib/utils";
import { updateRoomBookableAction } from "./actions";
import type { RoomAdminRow } from "@/lib/admin-queries";
import type { Dict } from "@/i18n";

interface Props {
  rooms: RoomAdminRow[];
  dict: Dict;
}

export function RoomsClient({ rooms, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const roomName = (r: RoomAdminRow) =>
    locale === "ar" ? (r.name_ar ?? r.name_en ?? r.id) : (r.name_en ?? r.id);

  const handleToggle = (roomId: string, current: boolean, status: string) => {
    if (!current && status === "unconfirmed") {
      toast.error(dict.rooms.bookableBlockedUnconfirmed);
      return;
    }
    setPendingId(roomId);
    startTransition(async () => {
      const res = await updateRoomBookableAction(roomId, !current);
      if (res.ok) {
        toast.success(dict.rooms.saved);
        router.refresh();
      } else {
        toast.error(
          res.error === "unconfirmed"
            ? dict.rooms.bookableBlockedUnconfirmed
            : dict.rooms.saveError,
        );
      }
      setPendingId(null);
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-foreground">{dict.rooms.pageTitle}</h1>

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-400">
        {dict.rooms.publicNotice}
      </div>

      {rooms.length === 0 ? (
        <p className="text-sm text-muted-foreground">{dict.rooms.noRooms}</p>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">{dict.rooms.colName}</th>
                  <th className="px-4 py-3 text-start">{dict.rooms.colStatus}</th>
                  <th className="px-4 py-3 text-start">{dict.rooms.colRatePlan}</th>
                  <th className="px-4 py-3 text-start">{dict.rooms.colSort}</th>
                  <th className="px-4 py-3 text-start">{dict.rooms.colBookable}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rooms.map((room) => (
                  <tr key={room.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{roomName(room)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          room.status === "verified"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
                        )}
                      >
                        {room.status === "verified"
                          ? dict.rooms.statusVerified
                          : dict.rooms.statusUnconfirmed}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {room.rate_plan_id ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{room.sort_order}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isPending && pendingId === room.id}
                        onClick={() => handleToggle(room.id, room.is_bookable, room.status)}
                        aria-label={`${dict.rooms.colBookable}: ${room.is_bookable ? dict.rooms.bookableOn : dict.rooms.bookableOff}`}
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          "disabled:opacity-50",
                          room.is_bookable ? "bg-primary" : "bg-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                            room.is_bookable ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0",
                          )}
                        />
                      </button>
                      {!room.is_bookable && room.status === "unconfirmed" && (
                        <span className="ms-2 text-xs text-muted-foreground">
                          {dict.rooms.unconfirmedNotice}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="rounded-xl border border-border bg-card p-4 shadow-soft"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-foreground">{roomName(room)}</p>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                      room.status === "verified"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
                    )}
                  >
                    {room.status === "verified"
                      ? dict.rooms.statusVerified
                      : dict.rooms.statusUnconfirmed}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">{dict.rooms.colBookable}:</span>
                  <button
                    type="button"
                    disabled={isPending && pendingId === room.id}
                    onClick={() => handleToggle(room.id, room.is_bookable, room.status)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                      room.is_bookable ? "bg-primary" : "bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm transition-transform",
                        room.is_bookable ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0",
                      )}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
