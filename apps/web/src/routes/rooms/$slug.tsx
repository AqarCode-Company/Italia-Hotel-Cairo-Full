import { createFileRoute, notFound } from "@tanstack/react-router";
import { RoomDetailSection } from "@/features/hotel-site/sections/room-detail";
import { findPublishedRoom, hotelPageHead, roomPageHead } from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/rooms/$slug")({
  head: ({ params }) => roomPageHead(params.slug) ?? hotelPageHead("rooms"),
  loader: ({ params }) => {
    if (!findPublishedRoom(params.slug)) throw notFound();
  },
  component: RoomDetailPage,
});

function RoomDetailPage() {
  const { slug } = Route.useParams();
  const room = findPublishedRoom(slug);
  if (!room) return null;
  return <RoomDetailSection room={room} />;
}
