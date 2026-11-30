import { useCallback, useEffect, useState, type FormEvent } from "react";

import { Link, useRouterState } from "@tanstack/react-router";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Coffee,
  CookingPot,
  Copy,
  Home,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Shirt,
  Snowflake,
  Star,
  Sun,
  Tv,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

import { FormField } from "@/components/ui/form-field";

import { ListboxSelect } from "@/components/ui/listbox-select";

import { gallery, logo, photoByKey, type GalleryImage, type GalleryKind } from "@/data/gallery";

import { publicValue } from "@/data/types";

import { getPublishedRooms } from "@/lib/published";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function RoomsSection({ standalone = false }: { standalone?: boolean }) {
  const { t, locale } = useSiteCopy();
  const publishedRooms = getPublishedRooms();
  const [guestFilter, setGuestFilter] = useState("any");
  const [bedFilter, setBedFilter] = useState("any");
  const filtered = publishedRooms.filter((room) => {
    const sleeps = publicValue(room.sleeps);
    const guestsOk =
      guestFilter === "any" ||
      (sleeps !== null && sleeps !== undefined && sleeps >= Number(guestFilter));
    const bed = publicValue(room.beds)?.en.toLowerCase() ?? "";
    const bedOk =
      bedFilter === "any" ||
      (bedFilter === "single" && bed.includes("single")) ||
      (bedFilter === "double" && bed.includes("double")) ||
      (bedFilter === "queen" && bed.includes("queen"));
    return guestsOk && bedOk;
  });

  return (
    <Section
      id="rooms"
      reveal
      exactClassName={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "py-14 md:py-20 lg:py-24",
      )}
      containerClassName="hotel-container px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={t("sections.rooms.title")}
        subtitle={t("sections.rooms.subtitle")}
        eyebrow={t("sections.rooms.eyebrow")}
      />
      {standalone && (
        <div className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-end">
          <FormField id="filter-guests" label={t("rooms.filterGuests")} className="sm:max-w-48">
            <ListboxSelect
              id="filter-guests"
              value={guestFilter}
              onChange={setGuestFilter}
              options={[
                { value: "any", label: t("booking.anyRoom") },
                { value: "1", label: "1+" },
                { value: "2", label: "2+" },
                { value: "3", label: "3+" },
              ]}
            />
          </FormField>
          <FormField id="filter-bed" label={t("rooms.filterBed")} className="sm:max-w-56">
            <ListboxSelect
              id="filter-bed"
              value={bedFilter}
              onChange={setBedFilter}
              options={[
                { value: "any", label: t("rooms.allBeds") },
                { value: "single", label: locale === "ar" ? "سرير مفرد" : "Single bed" },
                { value: "double", label: locale === "ar" ? "سرير دبل" : "Double bed" },
                { value: "queen", label: locale === "ar" ? "سرير كوين" : "Queen bed" },
              ]}
            />
          </FormField>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((room) => {
          const photo = photoByKey(room.photoKeys[0] ?? "");
          const size = publicValue(room.sizeM2);
          const sleeps = publicValue(room.sleeps);
          const beds = publicValue(room.beds);
          const features = room.features.filter((feature) => feature.status === "verified");
          return (
            <Card
              key={room.id}
              className="group flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {photo && (
                  <img
                    src={photo.url}
                    alt={photo.alt[locale]}
                    width="960"
                    height="720"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                )}
              </div>
              <CardHeader className="gap-3 px-6 pb-3 pt-6">
                <CardTitle className="font-display text-3xl font-semibold">
                  {room.name[locale]}
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  {size !== null && size !== undefined && (
                    <Badge variant="outline" className="rounded-full">
                      {t("room.size", { size })}
                    </Badge>
                  )}
                  {sleeps !== null && sleeps !== undefined && (
                    <Badge variant="outline" className="rounded-full">
                      {t("room.sleeps", { count: sleeps })}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex-1 px-6 pb-5">
                {beds && (
                  <p className="text-sm text-muted-foreground">
                    {t("room.bedDetails")}: {beds[locale]}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {features.slice(0, 4).map((feature, index) => (
                    <span
                      key={`${room.id}-feature-${index}`}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <Check className="size-3.5 text-brand-gold" aria-hidden="true" />
                      {feature.value[locale]}
                    </span>
                  ))}
                  {features.length > 4 && (
                    <span className="text-xs text-muted-foreground">+{features.length - 4}</span>
                  )}
                </div>
                <p className="mt-5 font-semibold text-primary">{t("room.priceOnRequest")}</p>
              </CardContent>
              <CardFooter className="grid gap-2 px-6 pb-6 sm:grid-cols-2">
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/rooms/$slug" params={{ slug: room.id }}>
                    {t("common.readMore")}
                  </Link>
                </Button>
                <Button asChild className="rounded-full">
                  <Link to="/contact" search={{ room: room.id }}>
                    {t("room.ask")}
                    <ArrowRight className="rtl-flip" aria-hidden="true" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
      {standalone && filtered.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{t("rooms.noResults")}</p>
      )}
      {standalone && publishedRooms.length > 0 && (
        <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[36rem] text-start text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">{t("nav.rooms")}</th>
                <th className="px-4 py-3 font-medium">
                  {t("room.size", { size: "" }).replace(/\s*m²/, "") || "m²"}
                </th>
                <th className="px-4 py-3 font-medium">{t("room.bedDetails")}</th>
                <th className="px-4 py-3 font-medium">{t("room.features")}</th>
              </tr>
            </thead>
            <tbody>
              {publishedRooms.map((room) => (
                <tr key={room.id} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-medium">{room.name[locale]}</td>
                  <td className="px-4 py-3">
                    {publicValue(room.sizeM2) ? `${publicValue(room.sizeM2)} m²` : "—"}
                  </td>
                  <td className="px-4 py-3">{publicValue(room.beds)?.[locale] ?? "—"}</td>
                  <td className="px-4 py-3">
                    {room.features
                      .filter((f) => f.status === "verified")
                      .map((f) => f.value[locale])
                      .join(" · ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  );
}
