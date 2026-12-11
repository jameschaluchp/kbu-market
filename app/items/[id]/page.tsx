import { notFound } from "next/navigation";
import { RoomView } from "@/components/room-view";
import { getRoom } from "@/lib/room";
import { getViewer } from "@/lib/session";

export default async function Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const room = await getRoom(id, viewer?.id);
  if (!room) notFound();
  return <RoomView key={room.id} initialRoom={room} />;
}
