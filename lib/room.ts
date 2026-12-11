import { ensureUserSchema, prisma } from "./db";
import { nextBid, settleExpired } from "./market";

export interface ChatMessage {
  id: string;
  body: string;
  senderName: string;
  isSeller: boolean;
  yours: boolean;
  createdAt: string;
}

export interface ChatThread {
  buyerId: string;
  buyerName: string;
  isWinner: boolean;
  canSend: boolean;
  messages: ChatMessage[];
}

export async function getRoom(id: string, viewerId?: string) {
  await ensureUserSchema();
  await settleExpired(id);
  const item = await prisma.item.findUnique({ where: { id }, include: {
    seller: { select: { name: true, faculty: true, role: true, verified: true, lineId: true } },
    winner: { select: { id: true, name: true } },
    bids: { orderBy: { amount: "desc" }, take: 30, include: { bidder: { select: { name: true, verified: true } } } },
    _count: { select: { bids: true } },
  } });
  if (!item) return null;

  const owner = !!viewerId && item.sellerId === viewerId;
  const winner = !!viewerId && item.winnerId === viewerId;
  const partner = item.winnerId && (owner || winner)
    ? await prisma.user.findUnique({ where: { id: owner ? item.winnerId : item.sellerId }, select: { name: true, lineId: true } })
    : null;

  const chatThreads: ChatThread[] = [];

  if (owner) {
    const rawMessages = await prisma.message.findMany({
      where: { itemId: item.id },
      orderBy: { createdAt: "asc" },
      take: 300,
      include: {
        buyer: { select: { id: true, name: true } },
        sender: { select: { name: true } },
      },
    });
    const byBuyer = new Map<string, ChatThread>();
    if (item.winner) {
      byBuyer.set(item.winner.id, {
        buyerId: item.winner.id,
        buyerName: item.winner.name,
        isWinner: true,
        canSend: true,
        messages: [],
      });
    }
    for (const msg of rawMessages) {
      if (msg.buyerId === item.sellerId) continue;
      let thread = byBuyer.get(msg.buyerId);
      if (!thread) {
        thread = {
          buyerId: msg.buyerId,
          buyerName: msg.buyer.name,
          isWinner: item.winnerId === msg.buyerId,
          canSend: true,
          messages: [],
        };
        byBuyer.set(msg.buyerId, thread);
      }
      thread.messages.push({
        id: msg.id,
        body: msg.body,
        senderName: msg.sender.name,
        isSeller: msg.senderId === item.sellerId,
        yours: msg.senderId === viewerId,
        createdAt: msg.createdAt.toISOString(),
      });
    }
    const ordered = [...byBuyer.values()].sort((a, b) => {
      if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
      const aLast = a.messages.at(-1)?.createdAt ?? "";
      const bLast = b.messages.at(-1)?.createdAt ?? "";
      return bLast.localeCompare(aLast);
    });
    chatThreads.push(...ordered);
  } else if (viewerId) {
    const rawMessages = await prisma.message.findMany({
      where: { itemId: item.id, buyerId: viewerId },
      orderBy: { createdAt: "asc" },
      take: 150,
      include: { sender: { select: { name: true } } },
    });
    if (item.status === "LIVE" || winner || rawMessages.length > 0) {
      chatThreads.push({
        buyerId: viewerId,
        buyerName: item.seller.name,
        isWinner: winner,
        canSend: item.status === "LIVE" || winner,
        messages: rawMessages.map(msg => ({
          id: msg.id,
          body: msg.body,
          senderName: msg.sender.name,
          isSeller: msg.senderId === item.sellerId,
          yours: msg.senderId === viewerId,
          createdAt: msg.createdAt.toISOString(),
        })),
      });
    }
  }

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
    chatThreads,
    bids: item.bids.map(bid => ({
      id: bid.id, amount: bid.amount, name: bid.bidder.name, verified: bid.bidder.verified,
      yours: bid.bidderId === viewerId, createdAt: bid.createdAt.toISOString(),
    })),
    bidCount: item._count.bids,
  };
}

export type Room = NonNullable<Awaited<ReturnType<typeof getRoom>>>;
