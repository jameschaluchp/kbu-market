import { Prisma, type Item, type User } from "@prisma/client";
import { prisma } from "./db";
import { baht, dropOffPoints, LATE_BID_EXTENSION_SECONDS } from "./catalog";

type Transaction = Prisma.TransactionClient;

export class MarketError extends Error {
  constructor(message: string, public status = 409) { super(message); }
}

export function isAuction(item: Pick<Item, "saleType">) {
  return item.saleType === "AUCTION" || item.saleType === "FLASH_AUCTION";
}

export function nextBid(item: Pick<Item, "startPrice" | "minStep">, top: number | null) {
  return top === null ? item.startPrice : top + item.minStep;
}

// Serialize wallet and listing mutations across app instances. Keeping one lock
// avoids overspending when someone bids on several listings at once.
export function marketTransaction<T>(run: (tx: Transaction) => Promise<T>) {
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(602016)`;
    return run(tx);
  }, { timeout: 10_000 });
}

async function leadingBid(tx: Transaction, itemId: string) {
  return tx.bid.findFirst({ where: { itemId }, orderBy: { amount: "desc" } });
}

async function heldCoins(tx: Transaction, bidderId: string, excludeItemId: string) {
  const [result] = await tx.$queryRaw<{ total: bigint }[]>`
    SELECT COALESCE(SUM(leader.amount), 0) AS total
    FROM (
      SELECT DISTINCT ON (b."itemId") b.amount, b."bidderId"
      FROM "Bid" b JOIN "Item" i ON i.id = b."itemId"
      WHERE i.status = 'LIVE' AND i.id <> ${excludeItemId}
      ORDER BY b."itemId", b.amount DESC
    ) leader
    WHERE leader."bidderId" = ${bidderId}
  `;
  return Number(result.total);
}

async function transfer(tx: Transaction, item: Item, winnerId: string, price: number) {
  const debit = await tx.user.updateMany({
    where: { id: winnerId, walletBalance: { gte: price } },
    data: { walletBalance: { decrement: price } },
  });
  if (!debit.count) throw new MarketError("The buyer does not have enough KBU Coins.");
  await tx.user.update({ where: { id: item.sellerId }, data: { walletBalance: { increment: price } } });
  await tx.walletTransaction.createMany({ data: [
    { type: "PURCHASE", itemId: item.id, userId: winnerId, amount: -price },
    { type: "SALE", itemId: item.id, userId: item.sellerId, amount: price },
  ] });
  await tx.item.update({ where: { id: item.id }, data: {
    status: "SOLD", finalPrice: price, winnerId, settledAt: new Date(),
  } });
}

export async function settleExpired(itemId?: string) {
  const where = { id: itemId, status: "LIVE" as const, endsAt: { lte: new Date() } };
  if (!(await prisma.item.findFirst({ where, select: { id: true } }))) return;
  await marketTransaction(async tx => {
    const items = await tx.item.findMany({ where });
    for (const item of items) {
      const bid = await leadingBid(tx, item.id);
      if (bid) await transfer(tx, item, bid.bidderId, bid.amount);
      else await tx.item.update({ where: { id: item.id }, data: { status: "ENDED", settledAt: new Date() } });
    }
  });
}

export async function endAuctionNow(itemId: string) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({ where: { id: itemId } });
    if (!item) throw new MarketError("Listing not found.", 404);
    if (!isAuction(item)) throw new MarketError("Only auctions can be ended early.", 400);
    if (item.status !== "LIVE") throw new MarketError("This auction is already closed.", 409);
    const bid = await leadingBid(tx, item.id);
    if (bid) {
      await transfer(tx, item, bid.bidderId, bid.amount);
      return { status: "SOLD" as const, message: `Auction ended and awarded for ${baht(bid.amount)}.` };
    }
    await tx.item.update({
      where: { id: item.id },
      data: { status: "ENDED", settledAt: new Date(), endsAt: new Date() },
    });
    return { status: "ENDED" as const, message: "Auction ended with no bids." };
  });
}

export type Offer =
  | { kind: "bid"; amount: number }
  | { kind: "quick"; increment: 5 | 10 }
  | { kind: "buy" }
  | { kind: "reserve" };

export function parseOffer(input: unknown): Offer {
  if (typeof input !== "object" || !input) throw new MarketError("Choose a valid action.", 400);
  const { kind, amount, increment } = input as Record<string, unknown>;
  if (kind === "bid" && typeof amount === "number" && Number.isSafeInteger(amount) && amount > 0 && amount <= 1_000_000) return { kind, amount };
  if (kind === "quick" && (increment === 5 || increment === 10)) return { kind, increment };
  if (kind === "buy" || kind === "reserve") return { kind };
  throw new MarketError("Enter a valid bid or choose an available action.", 400);
}

export async function makeOffer(itemId: string, viewer: User, offer: Offer) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({ where: { id: itemId } });
    if (!item) throw new MarketError("Listing not found.", 404);
    if (item.sellerId === viewer.id) throw new MarketError("You can’t make an offer on your own listing.", 403);
    const now = new Date();
    if (item.status !== "LIVE" || (item.endsAt && item.endsAt <= now)) throw new MarketError("This listing has closed.");

    if (offer.kind === "reserve" && item.saleType === "PASS_IT_ON") {
      await tx.reservation.create({ data: { itemId, userId: viewer.id } });
      await tx.item.update({ where: { id: itemId }, data: {
        status: "RESERVED", finalPrice: 0, winnerId: viewer.id, settledAt: now,
      } });
      return { message: "Item reserved." };
    }

    const buyer = await tx.user.findUniqueOrThrow({ where: { id: viewer.id }, select: { walletBalance: true } });
    const available = buyer.walletBalance - await heldCoins(tx, viewer.id, itemId);
    if (offer.kind === "buy" && item.saleType === "BUY_NOW") {
      if (item.startPrice > available) throw new MarketError("You don’t have enough available KBU Coins.");
      await transfer(tx, item, viewer.id, item.startPrice);
      return { message: "Purchase complete." };
    }

    if (!isAuction(item) || offer.kind === "buy" || offer.kind === "reserve" ||
      (offer.kind === "quick" && item.saleType !== "FLASH_AUCTION")) {
      throw new MarketError("This action is unavailable for this listing.", 400);
    }

    const top = await leadingBid(tx, itemId);
    const minimum = nextBid(item, top?.amount ?? null);
    const amount = offer.kind === "quick"
      ? Math.max(minimum, (top?.amount ?? item.startPrice) + offer.increment)
      : offer.amount;
    if (amount < minimum) throw new MarketError(`The minimum bid is now ${baht(minimum)}.`);
    if (amount > available) throw new MarketError("You don’t have enough available KBU Coins in your wallet. Leading bids hold coins until you’re outbid or the auction closes.");
    const acceptedAt = new Date();
    if (!item.endsAt || item.endsAt <= acceptedAt) throw new MarketError("This listing has closed.");
    const extensionMs = LATE_BID_EXTENSION_SECONDS * 1000;
    const extended = item.endsAt.getTime() - acceptedAt.getTime() <= extensionMs;
    await tx.bid.create({ data: { itemId, bidderId: viewer.id, amount, createdAt: acceptedAt } });
    if (extended) {
      await tx.item.update({ where: { id: itemId }, data: {
        endsAt: new Date(item.endsAt.getTime() + extensionMs),
      } });
    }
    const extension = extended ? ` Auction extended by ${LATE_BID_EXTENSION_SECONDS} seconds.` : "";
    return { message: `Bid placed for ${baht(amount)}.${extension}` };
  });
}

export async function chooseDropOff(itemId: string, viewerId: string, point: unknown, time?: unknown) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({ where: { id: itemId } });
    if (!item?.winnerId || (viewerId !== item.sellerId && viewerId !== item.winnerId)) {
      throw new MarketError("Only the trade partners can choose a drop-off point.", 403);
    }
    if (typeof point !== "string" || !dropOffPoints[item.campus].includes(point)) {
      throw new MarketError("Choose a drop-off point on the listing’s campus.", 400);
    }
    let dropOffTime: string | null = null;
    if (typeof time === "string") {
      const trimmed = time.trim();
      if (trimmed.length > 60) throw new MarketError("Enter a pickup time up to 60 characters.", 400);
      dropOffTime = trimmed || null;
    }
    await tx.item.update({ where: { id: itemId }, data: { dropOffPoint: point, dropOffTime } });
    return { message: "Drop-off saved." };
  });
}

export async function sendTradeMessage(itemId: string, viewerId: string, body: unknown) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({
      where: { id: itemId },
      select: { id: true, status: true, sellerId: true, winnerId: true },
    });
    if (!item) throw new MarketError("Listing not found.", 404);
    const isPartner = !!item.winnerId && (viewerId === item.sellerId || viewerId === item.winnerId);
    if (item.status !== "LIVE" && !isPartner) {
      throw new MarketError("Only the seller and buyer can chat about this closed trade.", 403);
    }
    const text = typeof body === "string" ? body.trim() : "";
    if (!text || text.length > 500) {
      throw new MarketError("Enter a message between 1 and 500 characters.", 400);
    }
    const created = await tx.message.create({
      data: { itemId, senderId: viewerId, body: text },
      select: { id: true },
    });
    return { id: created.id, message: "Message sent." };
  });
}
