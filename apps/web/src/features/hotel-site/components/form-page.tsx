import type { ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { hotel } from "@/data/hotel";
import { publicFact, publicValue } from "@/data/types";
import { eyebrow as eyebrowStyle } from "@/lib/surfaces";
import { useSiteCopy } from "../site-context-hooks";
import { AddressActions } from "./address-actions";
import { HotelMap } from "./hotel-map";
import { LtrValue } from "./ltr-value";
import { Section } from "./section";
import { SectionHeading } from "./section-heading";

/** Shared page for the booking and contact forms: hotel details, then the form. */
export function FormPage({
  title,
  subtitle,
  eyebrow,
  formTitle,
  children,
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  formTitle: string;
  children: ReactNode;
}) {
  return (
    <Section id="contact" standalone>
      <SectionHeading level={1} title={title} subtitle={subtitle} eyebrow={eyebrow} />
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
        <Card className="lg:order-last">
          <CardHeader className="p-6 pb-5 md:p-8 md:pb-6">
            <h2 className="font-display text-3xl font-semibold">{formTitle}</h2>
          </CardHeader>
          <CardContent className="p-6 pt-0 md:p-8 md:pt-0">{children}</CardContent>
        </Card>
        <HotelDetails />
      </div>
    </Section>
  );
}

function HotelDetails() {
  const { t: tContact } = useSiteCopy("contact");
  const { t: tLocation } = useSiteCopy("location");
  const { t: tHotel } = useSiteCopy("hotel");
  const phone = publicFact(hotel.contact.landline);
  const email = publicValue(hotel.contact.email);
  const contacts = [
    phone && {
      href: `tel:${phone.value}`,
      Icon: Phone,
      label: tContact("phone"),
      value: phone.display,
    },
    email && { href: `mailto:${email}`, Icon: Mail, label: tContact("email"), value: email },
  ].filter((contact) => contact !== null && contact !== undefined && contact !== "");

  return (
    <Card className="overflow-hidden lg:sticky lg:top-25">
      <div className="p-6 md:p-8">
        <p className={eyebrowStyle}>{tLocation("address")}</p>
        <p className="mt-2 font-display text-2xl font-semibold leading-snug">{tHotel("address")}</p>
        <AddressActions />
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {contacts.map(({ href, Icon, label, value }) => (
            <li key={href} className="last:-mb-4">
              <a
                href={href}
                className="flex items-center gap-4 py-4 transition-colors hover:text-primary"
              >
                <Icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">{label}</span>
                  <LtrValue className="mt-0.5 block break-all font-semibold">{value}</LtrValue>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <HotelMap className="aspect-[16/9]" />
    </Card>
  );
}
