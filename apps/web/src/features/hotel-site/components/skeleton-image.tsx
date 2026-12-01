import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { photoThumbUrl, responsiveImageProps, type ImageUsage } from "@/data/gallery";
import { cn } from "@/lib/utils";

export function SkeletonImage({
  url,
  usage,
  thumbOnly = false,
  alt,
  width,
  height,
  loading = "lazy",
  draggable,
  className,
  skeletonClassName,
}: {
  url: string;
  usage: ImageUsage;
  thumbOnly?: boolean;
  alt: string;
  width: string;
  height: string;
  loading?: "eager" | "lazy";
  draggable?: boolean;
  className?: string;
  skeletonClassName?: string;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(Boolean(imgRef.current?.complete));
  }, [url]);

  const imgProps = thumbOnly ? { src: photoThumbUrl(url) } : responsiveImageProps(url, usage);

  return (
    <>
      {!loaded && (
        <Skeleton className={cn("absolute inset-0 size-full rounded-none", skeletonClassName)} />
      )}
      <img
        ref={imgRef}
        {...imgProps}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        draggable={draggable}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={cn(
          "transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    </>
  );
}
