import type { RefObject } from "react";
import { m, useReducedMotion, useScroll, useTransform, type UseScrollOptions } from "framer-motion";
import { heroBackdrop } from "@/data/gallery";

/** Fills its positioned parent with the Cairo skyline, which drifts closer as `target` scrolls. */
export function CityBackdrop({
  target,
  offset,
  loading = "lazy",
}: {
  target: RefObject<HTMLElement | null>;
  offset: NonNullable<UseScrollOptions["offset"]>;
  loading?: "eager" | "lazy";
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target, offset });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-3xl lg:rounded-[2.25rem]">
      <m.img
        src={heroBackdrop.src}
        srcSet={heroBackdrop.srcSet}
        sizes={heroBackdrop.sizes}
        width={heroBackdrop.width}
        height={heroBackdrop.height}
        alt=""
        loading={loading}
        className="size-full object-cover object-[50%_55%]"
        style={reduceMotion ? {} : { scale }}
      />
    </div>
  );
}
