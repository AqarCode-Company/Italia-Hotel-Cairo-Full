import { createFileRoute } from "@tanstack/react-router";
import { GallerySection } from "@/features/hotel-site/sections/gallery";
import { hotelPageHead, localeFromHeadContext } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/gallery")({
  head: (ctx) => hotelPageHead("gallery", localeFromHeadContext(ctx)),
  component: GalleryPage,
});

function GalleryPage() {
  return <GallerySection standalone />;
}
