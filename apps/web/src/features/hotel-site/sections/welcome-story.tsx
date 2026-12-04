import { m } from "framer-motion";
import { Clock3, MapPin, Snowflake, Star, Wifi } from "lucide-react";
import { photoByKey } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { ratings } from "@/data/reviews";
import { useSiteCopy } from "../site-context-hooks";
import { RevealItem } from "../components/reveal";
import { useReveal } from "../components/use-reveal";
import { Section } from "../components/section";
import { SkeletonImage } from "../components/skeleton-image";

export function WelcomeStorySection({ muted = false }: { muted?: boolean }) {
  const { t: tHome } = useSiteCopy("home");
  const { t: tAmenities } = useSiteCopy("amenities");
  const { t: tHotel } = useSiteCopy("hotel");
  const { t: tGallery } = useSiteCopy("gallery");
  const reveal = useReveal();
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");

  const facts = [
    { icon: Clock3, label: tAmenities("items.front-desk-24") },
    { icon: Wifi, label: tAmenities("items.wifi") },
    { icon: Snowflake, label: tAmenities("items.ac") },
    { icon: MapPin, label: tHome("facts.downtownCairo") },
    ...(google ? [{ icon: Star, label: `${google.score.toFixed(1)}/5 Google` }] : []),
  ];

  const storyPhotos = [
    { key: "room-beds-1", captionKey: "room" },
    { key: "facilities-1", captionKey: "facilities" },
    { key: "skyline", captionKey: "skyline" },
  ];

  return (
    <Section muted={muted} aria-labelledby="welcome-title">
      <m.div {...reveal} className="mx-auto mb-10 max-w-3xl text-center md:mb-12">
        <p className="mb-3 text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
          {tHome("eyebrow")}
        </p>
        <h2
          id="welcome-title"
          className="font-display text-4xl font-semibold leading-tight md:text-5xl"
        >
          {hotel.name}
        </h2>
        <p className="mx-auto mt-5 max-w-prose text-sm leading-7 text-muted-foreground md:text-base">
          {tHotel("summary")}
        </p>
      </m.div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {facts.map((fact, index) => (
          <RevealItem
            key={fact.label}
            index={index}
            className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-4 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
          >
            <fact.icon className="size-5 shrink-0 text-brand-gold" aria-hidden="true" />
            <span className="text-sm font-medium">{fact.label}</span>
          </RevealItem>
        ))}
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {storyPhotos.map((item, index) => {
          const photo = photoByKey(item.key);
          if (!photo) return null;
          return (
            <RevealItem key={item.key} index={index}>
              <figure className="overflow-hidden rounded-xl bg-muted shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <SkeletonImage
                    url={photo.url}
                    usage="editorial"
                    alt={tGallery(`items.${photo.key}.alt`)}
                    width="1200"
                    height="800"
                    className="size-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-sm text-muted-foreground">
                  {tHome(`story.${item.captionKey}`)}
                </figcaption>
              </figure>
            </RevealItem>
          );
        })}
      </div>
    </Section>
  );
}
