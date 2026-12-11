import { ensureUserSchema, prisma } from "./db";
import { nextBid, settleExpired } from "./market";

export async function getRoom(id: string, viewerId?: string) {
  await ensureUserSchema();
  await settleExpired(id);
  const item = await prisma.item.findUnique({ where: { id }, include: {
    seller: { select: { name: true, faculty: true, role: true, verified: true, lineId: true } },
    winner: { select: { name: true } },
    bids: { orderBy: { amount: "desc" }, take: 30, include: { bidder: { select: { name: true, verified: true } } } },
    _count: { select: { bids: true } },
  } });
  if (!item) return null;
  const owner = item.sellerId === viewerId;
  const winner = !!viewerId && item.winnerId === viewerId;
  const partner = item.winnerId && (owner || winner)
    ? await prisma.user.findUnique({ where: { id: owner ? item.winnerId : item.sellerId }, select: { name: true, lineId: true } })
    : null;
  const canViewMessages = item.status === "LIVE" || !!partner;
  const messages = canViewMessages
    ? await prisma.message.findMany({
        where: { itemId: item.id },
        orderBy: { createdAt: "asc" },
        take: 100,
        include: { sender: { select: { name: true } } },
      })
    : [];
  return {
    id: item.id, title: item.title, description: item.description, campus: item.campus, category: item.category,
    condition: item.condition, saleType: item.saleType, status: item.status, photoUrl: item.photoUrl,
    isDemo: item.isDemo,
    seller: {
      name: item.seller.name,
      faculty: item.seller.faculty,
      role: item.seller.role,
      verified: item.seller.verified,
      lineId: viewerId ? item.seller.lineId : null,
    },
    winnerName: item.winner?.name ?? null,
    endsAt: item.endsAt?.toISOString() ?? null, serverTime: Date.now(),
    price: item.finalPrice ?? item.bids[0]?.amount ?? item.startPrice,
    minimum: nextBid(item, item.bids[0]?.amount ?? null), minStep: item.minStep,
    owner, winner, signedIn: !!viewerId, leading: !!viewerId && item.bids[0]?.bidderId === viewerId,
    partner,
    dropOffPoint: partner ? item.dropOffPoint : null,
    dropOffTime: partner ? item.dropOffTime : null,
    messages: messages.map(msg => ({
      id: msg.id,
      body: msg.body,
      senderName: msg.sender.name,
      isSeller: msg.senderId === item.sellerId,
      yours: msg.senderId === viewerId,
      createdAt: msg.createdAt.toISOString(),
    })),
    bids: item.bids.map(bid => ({
      id: bid.id, amount: bid.amount, name: bid.bidder.name, verified: bid.bidder.verified,
      yours: bid.bidderId === viewerId, createdAt: bid.createdAt.toISOString(),
    })),
    bidCount: item._count.bids,
  };
}

export type Room = NonNullable<Awaited<ReturnType<typeof getRoom>>>;
