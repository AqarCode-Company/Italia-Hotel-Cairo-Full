import { Clock3, MapPin, Snowflake, Star, Wifi } from "lucide-react";
import { photoByKey } from "@/data/gallery";
import { showTeam } from "@/data/policies";
import { ratings } from "@/data/reviews";
import { getTeamMemberName, team } from "@/data/team";
import { photoSurface, surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";
import { SkeletonImage } from "../components/skeleton-image";
import { useSiteCopy } from "../site-context-hooks";
import { PolicyPage } from "./policy-page";

const STORY_PHOTOS = [
  { key: "triple", captionKey: "room" },
  { key: "lounge", captionKey: "facilities" },
  { key: "cairo-skyline", captionKey: "skyline" },
] as const;

export function AboutSection() {
  const { t: tHome } = useSiteCopy("home");
  const { t: tAmenities } = useSiteCopy("amenities");
  const { t: tGallery } = useSiteCopy("gallery");
  const { t: tPolicies, locale } = useSiteCopy("policies");
  const google = ratings.find((r) => r.platform === "Google" && r.status === "verified");

  const facts = [
    { icon: Clock3, label: tAmenities("items.front-desk-24") },
    { icon: Wifi, label: tAmenities("items.wifi") },
    { icon: Snowflake, label: tAmenities("items.ac") },
    google
      ? { icon: Star, label: `${google.score.toFixed(1)}/5 Google` }
      : { icon: MapPin, label: tHome("facts.downtownCairo") },
  ];

  return (
    <PolicyPage pageKey="about">
      <ul
        className={cn(surface, "grid grid-cols-2 gap-px overflow-hidden bg-border sm:grid-cols-4")}
      >
        {facts.map((fact) => (
          <li
            key={fact.label}
            className="flex flex-col items-center gap-2.5 bg-card px-3 py-5 text-center text-sm font-medium"
          >
            <fact.icon className="size-5 text-brand-gold" aria-hidden="true" />
            {fact.label}
          </li>
        ))}
      </ul>
      <div className="grid gap-4 sm:grid-cols-3">
        {STORY_PHOTOS.map((item) => {
          const photo = photoByKey(item.key);
          if (!photo) return null;
          return (
            <figure key={item.key}>
              <div className={cn(photoSurface, "aspect-[4/3] sm:aspect-[4/5]")}>
                <SkeletonImage
                  url={photo.url}
                  usage="editorial"
                  alt={tGallery(`items.${photo.key}.alt`)}
                  width="900"
                  height="1125"
                  className="size-full object-cover"
                />
              </div>
              <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                {tHome(`story.${item.captionKey}`)}
              </figcaption>
            </figure>
          );
        })}
      </div>
      {showTeam && (
        <ul className={cn(surface, "grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 md:p-8")}>
          {team
            .filter((member) => member.name.status !== "unconfirmed")
            .map((member) => (
              <li key={member.id}>
                <p className="font-medium">{getTeamMemberName(member, locale)}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tPolicies(`pages.about.sections.team.roles.${member.role}`)}
                </p>
              </li>
            ))}
        </ul>
      )}
    </PolicyPage>
  );
}
