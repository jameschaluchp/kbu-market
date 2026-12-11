import { ensureUserSchema, prisma } from "@/lib/db";
import { getViewer } from "@/lib/session";

export interface InboxThread {
  key: string;
  itemId: string;
  itemTitle: string;
  itemPhotoUrl: string;
  itemStatus: string;
  buyerId: string;
  otherName: string;
  isSellerView: boolean;
  lastMessageId: string;
  lastMessage: string;
  lastSenderName: string;
  lastCreatedAt: string;
  fromOther: boolean;
  messageCount: number;
}

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) {
    return Response.json({ error: "Sign in to view messages." }, { status: 401 });
  }
  await ensureUserSchema();

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { buyerId: viewer.id },
        { item: { sellerId: viewer.id } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      item: {
        select: {
          id: true,
          title: true,
          photoUrl: true,
          status: true,
          sellerId: true,
          seller: { select: { name: true } },
        },
      },
      buyer: { select: { id: true, name: true } },
      sender: { select: { id: true, name: true } },
    },
  });

  const grouped = new Map<string, InboxThread>();

  for (const msg of messages) {
    if (msg.buyerId === msg.item.sellerId) continue;
    const key = `${msg.itemId}:${msg.buyerId}`;
    const existing = grouped.get(key);
    if (existing) {
      existing.messageCount += 1;
      continue;
    }
    const isSellerView = msg.item.sellerId === viewer.id;
    grouped.set(key, {
      key,
      itemId: msg.itemId,
      itemTitle: msg.item.title,
      itemPhotoUrl: msg.item.photoUrl,
      itemStatus: msg.item.status,
      buyerId: msg.buyerId,
      otherName: isSellerView ? msg.buyer.name : msg.item.seller.name,
      isSellerView,
      lastMessageId: msg.id,
      lastMessage: msg.body,
      lastSenderName: msg.sender.name,
      lastCreatedAt: msg.createdAt.toISOString(),
      fromOther: msg.senderId !== viewer.id,
      messageCount: 1,
    });
  }

  return Response.json(
    { viewerId: viewer.id, threads: [...grouped.values()].slice(0, 30), serverTime: Date.now() },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
