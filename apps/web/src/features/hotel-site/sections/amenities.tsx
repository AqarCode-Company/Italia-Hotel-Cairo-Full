import { getConfirmedAmenities } from "@/data/amenities";

import { photoSurface } from "@/lib/surfaces";
import { useSiteCopy } from "../site-context-hooks";

import { AmenityGrid } from "../components/amenity-grid";
import { EditorialPhoto } from "../components/editorial-photo";

import { Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function AmenitiesSection() {
  const { t: tAmenities } = useSiteCopy("amenities");
  const publishedAmenities = getConfirmedAmenities();
  const groups = [
    {
      title: tAmenities("groups.inRoom"),
      ids: ["ac", "satellite-tv", "private-bathroom", "kettle"],
    },
    {
      title: tAmenities("groups.services"),
      ids: [
        "front-desk-24",
        "security-24",
        "luggage-storage",
        "housekeeping",
        "laundry",
        "tours-tickets",
        "currency-exchange",
      ],
    },
    {
      title: tAmenities("groups.diningFacilities"),
      ids: ["breakfast", "shared-kitchen", "airport-transfer", "elevator", "wifi"],
    },
  ]
    .map((group) => ({
      title: group.title,
      items: publishedAmenities.filter((a) => group.ids.includes(a.id)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <Section id="amenities" standalone>
      <SectionHeading
        level={1}
        title={tAmenities("title")}
        subtitle={tAmenities("subtitle")}
        eyebrow={tAmenities("eyebrow")}
      />
      <div className="grid gap-10">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-4 font-display text-2xl font-semibold">{group.title}</h2>
            <AmenityGrid amenities={group.items} className="sm:grid-cols-3 lg:grid-cols-4" />
          </section>
        ))}
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <EditorialPhoto
          imageKey="lounge"
          className={photoSurface}
          imgClassName="aspect-[16/9] w-full object-cover"
        />
        <EditorialPhoto
          imageKey="breakfast"
          className={photoSurface}
          imgClassName="aspect-[16/9] w-full object-cover"
        />
      </div>
    </Section>
  );
}
