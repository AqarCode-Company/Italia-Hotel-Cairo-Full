import { createFileRoute } from "@tanstack/react-router";
import { GallerySection } from "@/features/hotel-site/sections/gallery";
import { hotelPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/gallery")({
  head: () => hotelPageHead("gallery"),
  component: GalleryPage,
});

function GalleryPage() {
  return <GallerySection standalone />;
}
