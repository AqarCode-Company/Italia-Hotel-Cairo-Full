import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hotel } from "@/data/hotel";
import { roomUnits } from "@/data/room-categories";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { RevealItem } from "../components/reveal";
import { Section } from "../components/section";
import { SectionHeading } from "../components/section-heading";
import { UnitCard } from "../components/unit-card";
import { useSiteCopy } from "../site-context-hooks";

/**
 * The /rooms index page: one card per physical room. The last cell of the grid
 * offers help choosing, so the rows end full on two and three columns.
 */
export function AllRoomsSection() {
  const { t: tRooms } = useSiteCopy("rooms");
  const { t: tBooking } = useSiteCopy("booking");
  const whatsapp = publicValue(hotel.contact.whatsapp);

  return (
    <Section id="rooms" standalone>
      <SectionHeading
        level={1}
        title={tRooms("title")}
        subtitle={tRooms("subtitle")}
        eyebrow={tRooms("eyebrow")}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {roomUnits.map((unit, index) => (
          <UnitCard key={unit.id} unit={unit} index={index} detailsLink />
        ))}
        {whatsapp && (
          <RevealItem
            index={roomUnits.length}
            className="flex flex-col items-start justify-center rounded-2xl bg-muted p-6 md:p-8"
          >
            <h2 className="font-display text-3xl font-semibold">{tRooms("helpTitle")}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{tRooms("helpBody")}</p>
            <Button asChild variant="outline" className="mt-6 h-11 rounded-full px-5">
              <a
                href={buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                {tRooms("helpCta")}
              </a>
            </Button>
          </RevealItem>
        )}
      </div>
    </Section>
  );
}
