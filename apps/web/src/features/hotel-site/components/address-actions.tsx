import { useState } from "react";
import { Copy, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { hotel } from "@/data/hotel";
import { useSiteCopy } from "../site-context-hooks";

/** "Open in maps" and "copy address", the same pair wherever the address is. */
export function AddressActions() {
  const { t: tLocation } = useSiteCopy("location");
  const { t: tHotel } = useSiteCopy("hotel");
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(tHotel("address"));
      setCopied(true);
      toast.success(tLocation("copied"));
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <Button asChild variant="outline" className="rounded-full">
        <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
          <MapPin className="size-4" aria-hidden="true" />
          {tLocation("openMaps")}
        </a>
      </Button>
      <Button type="button" variant="outline" className="rounded-full" onClick={copyAddress}>
        <Copy className="size-4" aria-hidden="true" />
        {copied ? tLocation("copied") : tLocation("copyAddress")}
      </Button>
    </div>
  );
}
