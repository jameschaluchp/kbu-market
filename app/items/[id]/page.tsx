import { headers } from "next/headers";
import { AuctionShare, auctionShareUrl } from "@/components/auction-share";
import { notFound } from "next/navigation";
import { RoomView } from "@/components/room-view";
import { getRoom } from "@/lib/room";
import { getViewer } from "@/lib/session";

export default async function Listing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const room = await getRoom(id, viewer?.id);
  if (!room) notFound();
  const auction = room.saleType === "AUCTION" || room.saleType === "FLASH_AUCTION";
  const shareUrl = auction ? auctionShareUrl(await headers(), room.id) : null;
  return <RoomView key={room.id} initialRoom={room} sharing={shareUrl ? <AuctionShare url={shareUrl} /> : null} />;
}
