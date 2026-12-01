import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { photoByKey, responsiveImageProps, type ImageUsage } from "@/data/gallery";
import { cn } from "@/lib/utils";
import { useSiteCopy } from "../site-context-hooks";

/** Reuses a gallery photo in context, so every vendored image has a real job. */
export function EditorialPhoto({
  imageKey,
  className = "",
  imgClassName = "",
  usage = "editorial",
}: {
  imageKey: string;
  className?: string;
  imgClassName?: string;
  usage?: ImageUsage;
}) {
  const { t } = useSiteCopy("gallery");
  const photo = photoByKey(imageKey);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, [imageKey]);

  if (!photo) return null;
  return (
    <figure
      role="img"
      aria-label={t(`items.${photo.key}.alt`)}
      className={cn("relative", className)}
    >
      {!loaded && <Skeleton className="absolute inset-0 size-full rounded-none" />}
      <img
        ref={imgRef}
        {...responsiveImageProps(photo.url, usage)}
        alt=""
        width="1200"
        height="800"
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          imgClassName,
        )}
      />
    </figure>
  );
}
