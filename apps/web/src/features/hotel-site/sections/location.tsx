import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { eyebrow, photoSurface, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { AddressActions } from "../components/address-actions";
import { EditorialPhoto } from "../components/editorial-photo";
import { HotelMap } from "../components/hotel-map";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";
import { useSiteCopy } from "../site-context-hooks";

export function LocationSection() {
  const { t: tLocation } = useSiteCopy("location");
  const { t: tHotel } = useSiteCopy("hotel");
  return (
    <Section id="location" standalone>
      <SectionHeading
        level={1}
        title={tLocation("title")}
        subtitle={tLocation("subtitle")}
        eyebrow={tLocation("eyebrow")}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <div className={cn(surface, "min-h-80 flex-1 overflow-hidden")}>
            <HotelMap className="h-full min-h-80" />
          </div>
          <EditorialPhoto
            imageKey="cairo-skyline"
            className={photoSurface}
            imgClassName="aspect-[16/9] w-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-6">
          <div className={cn(surface, "p-6 md:p-8")}>
            <p className={eyebrow}>{tLocation("address")}</p>
            <p className="mt-2 font-display text-2xl font-semibold leading-snug">
              {tHotel("address")}
            </p>
            <AddressActions />
          </div>
          <div className={cn(surface, "flex-1 p-6 md:p-8")}>
            <h2 className="font-display text-2xl font-semibold">{tLocation("nearby")}</h2>
            <ul className="mt-3 grid gap-3">
              {hotel.nearby.map((place) => {
                const distance = publicValue(place.distance);
                if (!distance) return null;
                return (
                  <li key={place.id} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted-foreground">
                      {tLocation(`nearbyItems.${place.id}`)}
                    </span>
                    <span className="shrink-0 font-medium text-foreground">
                      {place.unit === "km"
                        ? tLocation("distanceKm", { distance })
                        : tLocation("distanceM", { distance })}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">
              {tLocation("distanceNote")}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
