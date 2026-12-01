import { photoByKey } from "@/data/gallery";
import { useSiteCopy } from "../site-context";

/** Reuses a gallery photo in context, so every vendored image has a real job. */
export function EditorialPhoto({
  imageKey,
  className = "",
  imgClassName = "",
}: {
  imageKey: string;
  className?: string;
  imgClassName?: string;
}) {
  const { t } = useSiteCopy("gallery");
  const photo = photoByKey(imageKey);
  if (!photo) return null;
  return (
    <figure role="img" aria-label={t(`items.${photo.key}.alt`)} className={className}>
      <img
        src={photo.url}
        alt=""
        width="1200"
        height="800"
        loading="lazy"
        decoding="async"
        className={imgClassName}
      />
    </figure>
  );
}
