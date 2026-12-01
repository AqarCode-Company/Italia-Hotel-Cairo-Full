import { createFileRoute, notFound } from "@tanstack/react-router";
import { RoomDetailSection } from "@/features/hotel-site/sections/room-detail";
import {
  findPublishedRoom,
  hotelPageHead,
  localeFromHeadContext,
  roomPageHead,
} from "@/features/hotel-site/page-head";

export const Route = createFileRoute("/rooms/$slug")({
  head: (ctx) =>
    roomPageHead(ctx.params.slug, localeFromHeadContext(ctx)) ??
    hotelPageHead("rooms", localeFromHeadContext(ctx)),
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
