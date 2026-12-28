import { hotel } from "@/data/hotel";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";

export function HotelMap({ className }: { className?: string }) {
  const { t: tLocation } = useSiteCopy("location");
  return (
    <iframe
      title={tLocation("mapTitle")}
      src={hotel.geo.mapEmbedUrl}
      className={cn("block w-full border-0", className)}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
