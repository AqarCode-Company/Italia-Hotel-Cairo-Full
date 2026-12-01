import { useCallback, useEffect, useState, type FormEvent } from "react";

import { motion } from "framer-motion";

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

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

import { gallery, logo, photoByKey, type GalleryImage, type GalleryKind } from "@/data/gallery";

import { cn } from "@/lib/utils";

import { useHotelSite, useSiteCopy } from "../site-context";

import { RevealItem, Section, useReveal } from "../components/section";

import { SectionHeading } from "../components/section-heading";

export function GallerySection({ standalone = false }: { standalone?: boolean }) {
  const { t: tGallery, locale } = useSiteCopy("gallery");
  const reveal = useReveal();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState<GalleryKind | "all">("all");
  const categories: Array<GalleryKind | "all"> = [
    "all",
    "room",
    "beds",
    "food",
    "facilities",
    "exterior",
    "skyline",
    "details",
  ];
  const filtered = filter === "all" ? gallery : gallery.filter((image) => image.kind === filter);
  const activeImage = activeIndex === null ? null : filtered[activeIndex];
  const changeImage = useCallback(
    (amount: number) => {
      if (activeIndex === null || filtered.length === 0) return;
      setActiveIndex((activeIndex + amount + filtered.length) % filtered.length);
    },
    [activeIndex, filtered.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") changeImage(1);
      if (event.key === "ArrowLeft") changeImage(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, changeImage]);

  return (
    <motion.section
      id="gallery"
      {...reveal}
      className={cn(
        "scroll-mt-24",
        standalone ? "pt-28 pb-14 md:pb-20 lg:pb-24" : "bg-muted/50 py-14 md:py-20 lg:py-24",
      )}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-0">
        <SectionHeading
          level={standalone ? 1 : 2}
          title={tGallery("title")}
          subtitle={tGallery("subtitle")}
          eyebrow={tGallery("eyebrow")}
        />
        {standalone && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                type="button"
                variant={filter === category ? "default" : "outline"}
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setFilter(category);
                  setActiveIndex(null);
                }}
              >
                {category === "all" ? tGallery("all") : tGallery(`categories.${category}`)}
              </Button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {filtered.map((image, index) => (
            <RevealItem key={image.key} index={index}>
              <button
                type="button"
                className="group relative block w-full overflow-hidden rounded-xl bg-muted text-start shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setActiveIndex(index)}
                aria-label={tGallery("openImage", { number: index + 1 })}
              >
                <img
                  src={image.url}
                  alt={tGallery(`items.${image.key}.alt`)}
                  width="960"
                  height="720"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/75 to-transparent p-4 pt-12 text-xs font-medium text-background">
                  {tGallery(`items.${image.key}.alt`)}
                </span>
              </button>
            </RevealItem>
          ))}
        </div>
      </div>
      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-5xl border-border bg-card p-3 sm:p-5">
          {activeImage && (
            <>
              <DialogTitle className="sr-only">
                {tGallery(`items.${activeImage.key}.alt`)}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {tGallery("imageNumber", { number: (activeIndex ?? 0) + 1 })}
              </DialogDescription>
              <div className="relative grid min-h-[18rem] place-items-center overflow-hidden rounded-md bg-muted sm:min-h-[32rem]">
                <img
                  src={activeImage.url}
                  alt={tGallery(`items.${activeImage.key}.alt`)}
                  className="max-h-[78dvh] w-full object-contain"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={tGallery("previous")}
                  onClick={() => changeImage(-1)}
                >
                  <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full"
                  aria-label={tGallery("next")}
                  onClick={() => changeImage(1)}
                >
                  <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
                </Button>
              </div>
              <p className="px-1 text-sm text-muted-foreground">
                {tGallery(`items.${activeImage.key}.alt`)}
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.section>
  );
}
