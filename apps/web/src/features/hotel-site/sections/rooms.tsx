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
import { rates } from "@/data/rates";

import { getPublishedRooms } from "@/lib/published";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { RevealItem, Section } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function RoomsSection({ standalone = false }: { standalone?: boolean }) {
  const { t: tRooms, locale } = useSiteCopy("rooms");
  const { t: tRoom } = useSiteCopy("room");
  const { t: tCommon } = useSiteCopy("common");
  const { t: tBooking } = useSiteCopy("booking");
  const { t: tNav } = useSiteCopy("nav");
  const { t: tGallery } = useSiteCopy("gallery");
  const publishedRooms = getPublishedRooms();
  const [guestFilter, setGuestFilter] = useState("any");
  const [bedFilter, setBedFilter] = useState("any");
  const filtered = publishedRooms.filter((room) => {
    const sleeps = publicValue(room.sleeps);
    const guestsOk =
      guestFilter === "any" ||
      (sleeps !== null && sleeps !== undefined && sleeps >= Number(guestFilter));
    const bedOk =
      bedFilter === "any" || room.bedTypes.includes(bedFilter as "single" | "double" | "queen");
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
      containerClassName="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0"
    >
      <SectionHeading
        level={standalone ? 1 : 2}
        title={tRooms("title")}
        subtitle={tRooms("subtitle")}
        eyebrow={tRooms("eyebrow")}
      />
      {standalone && (
        <div className="my-8 rounded-xl border border-border bg-card p-4 shadow-soft sm:p-6">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {tRooms("rates.title")}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-start text-sm">
              <caption className="sr-only">{tRooms("rates.title")}</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-3 py-3 text-start">
                    {tRooms("rates.category")}
                  </th>
                  {rates.map((rate) => (
                    <th scope="col" key={rate.id} className="px-3 py-3 text-center">
                      {tRooms(`rates.${rate.id}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(["egp", "usd"] as const).map((currency) => (
                  <tr key={currency} className="border-b border-border last:border-0">
                    <th scope="row" className="px-3 py-4 text-start font-medium">
                      {tRooms(`rates.${currency}`)}
                    </th>
                    {rates.map((rate) => {
                      const amount = publicValue(rate[currency]);
                      return (
                        <td key={rate.id} className="px-3 py-4 text-center">
                          {amount === undefined
                            ? "—"
                            : new Intl.NumberFormat(locale, {
                                style: "currency",
                                currency: currency === "egp" ? "EGP" : "USD",
                                maximumFractionDigits: 0,
                              }).format(amount)}{" "}
                          <span className="text-xs text-muted-foreground">
                            {tRooms("rates.unit")}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">
            {tRooms("rates.ownerNote")}
          </p>
        </div>
      )}
      {standalone && (
        <div className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-end">
          <FormField id="filter-guests" label={tRooms("filterGuests")} className="sm:max-w-48">
            <ListboxSelect
              id="filter-guests"
              value={guestFilter}
              onChange={setGuestFilter}
              options={[
                { value: "any", label: tBooking("anyRoom") },
                { value: "1", label: "1+" },
                { value: "2", label: "2+" },
                { value: "3", label: "3+" },
              ]}
            />
          </FormField>
          <FormField id="filter-bed" label={tRooms("filterBed")} className="sm:max-w-56">
            <ListboxSelect
              id="filter-bed"
              value={bedFilter}
              onChange={setBedFilter}
              options={[
                { value: "any", label: tRooms("allBeds") },
                { value: "single", label: tRooms("beds.single") },
                { value: "double", label: tRooms("beds.double") },
                { value: "queen", label: tRooms("beds.queen") },
              ]}
            />
          </FormField>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((room, index) => {
          const photo = photoByKey(room.photoKeys[0] ?? "");
          const size = publicValue(room.sizeM2);
          const sleeps = publicValue(room.sleeps);
          const beds = publicValue(room.beds);
          const features = room.features.filter((feature) => feature.status === "verified");
          return (
            <RevealItem key={room.id} index={index} className="h-full">
              <Card className="group flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {photo && (
                    <img
                      src={photo.url}
                      alt={tGallery(`items.${photo.key}.alt`)}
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
                    {tRoom(`items.${room.id}.name`)}
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    {size !== null && size !== undefined && (
                      <Badge variant="outline" className="rounded-full">
                        {tRoom("size", { size })}
                      </Badge>
                    )}
                    {sleeps !== null && sleeps !== undefined && (
                      <Badge variant="outline" className="rounded-full">
                        {tRoom("sleeps", { count: sleeps })}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 px-6 pb-5">
                  {beds && (
                    <p className="text-sm text-muted-foreground">
                      {tRoom("bedDetails")}:{" "}
                      {publicValue(room.beds) ? tRoom(`items.${room.id}.beds`) : "—"}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {features.slice(0, 4).map((feature, index) => (
                      <span
                        key={`${room.id}-feature-${index}`}
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                      >
                        <Check className="size-3.5 text-brand-gold" aria-hidden="true" />
                        {tRoom(`items.${room.id}.features.${feature.id}`)}
                      </span>
                    ))}
                    {features.length > 4 && (
                      <span className="text-xs text-muted-foreground">+{features.length - 4}</span>
                    )}
                  </div>
                  <p className="mt-5 font-semibold text-primary">{tRoom("priceOnRequest")}</p>
                </CardContent>
                <CardFooter className="grid gap-2 px-6 pb-6 sm:grid-cols-2">
                  <Button asChild variant="outline" className="rounded-full">
                    <Link to="/rooms/$slug" params={{ slug: room.id }}>
                      {tCommon("readMore")}
                    </Link>
                  </Button>
                  <Button asChild className="rounded-full">
                    <Link to="/contact" search={{ room: room.id }}>
                      {tRoom("ask")}
                      <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </RevealItem>
          );
        })}
      </div>
      {standalone && filtered.length === 0 && (
        <p className="mt-6 text-center text-sm text-muted-foreground">{tRooms("noResults")}</p>
      )}
      {standalone && publishedRooms.length > 0 && (
        <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card shadow-soft">
          <table className="w-full min-w-[36rem] text-start text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">{tNav("rooms")}</th>
                <th className="px-4 py-3 font-medium">{tRoom("sizeShort")}</th>
                <th className="px-4 py-3 font-medium">{tRoom("bedDetails")}</th>
                <th className="px-4 py-3 font-medium">{tRoom("features")}</th>
              </tr>
            </thead>
            <tbody>
              {publishedRooms.map((room) => (
                <tr key={room.id} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-medium">{tRoom(`items.${room.id}.name`)}</td>
                  <td className="px-4 py-3">
                    {publicValue(room.sizeM2) ? `${publicValue(room.sizeM2)} m²` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {publicValue(room.beds) ? tRoom(`items.${room.id}.beds`) : "-"}
                  </td>
                  <td className="px-4 py-3">
                    {room.features
                      .filter((f) => f.status === "verified")
                      .map((f) => tRoom(`items.${room.id}.features.${f.id}`))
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
