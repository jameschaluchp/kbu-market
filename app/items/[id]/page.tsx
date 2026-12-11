import { headers } from "next/headers";
import { AuctionShare, auctionShareUrl } from "@/components/auction-share";
import { ShareButton } from "@/components/share-button";
import { notFound } from "next/navigation";
import { RoomView } from "@/components/room-view";
import { getLocale } from "@/lib/locale-server";
import { getRoom } from "@/lib/room";
import { getViewer } from "@/lib/session";

export default async function Listing({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string; chat?: string; buyer?: string }>;
}) {
  const [{ id }, query, viewer, locale] = await Promise.all([params, searchParams, getViewer(), getLocale()]);
  const room = await getRoom(id, viewer?.id);
  if (!room) notFound();
  const auction = room.saleType === "AUCTION" || room.saleType === "FLASH_AUCTION";
  const shareUrl = auctionShareUrl(await headers(), room.id);
  const sharing = shareUrl ? (
    <div className="flex items-center gap-2">
      <ShareButton url={shareUrl} title={room.title} />
      {auction && <AuctionShare url={shareUrl} locale={locale} />}
    </div>
  ) : null;
  const demoLogin = process.env.DEMO_LOGIN !== "0";
  return (
    <RoomView
      key={room.id}
      initialRoom={room}
      sharing={sharing}
      demoLogin={demoLogin}
      initialEdit={query.edit === "1"}
      initialChatOpen={query.chat === "1"}
      initialBuyerId={query.buyer}
    />
  );
}
