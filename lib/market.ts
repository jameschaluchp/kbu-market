import { Condition, Prisma, type Item, type User } from "@prisma/client";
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

export async function sendTradeMessage(itemId: string, viewerId: string, body: unknown, targetBuyerId?: unknown) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({
      where: { id: itemId },
      select: { id: true, status: true, sellerId: true, winnerId: true },
    });
    if (!item) throw new MarketError("Listing not found.", 404);

    let buyerId: string;
    if (viewerId === item.sellerId) {
      if (typeof targetBuyerId !== "string" || !targetBuyerId.trim() || targetBuyerId === item.sellerId) {
        throw new MarketError("Choose a buyer conversation to reply to.", 400);
      }
      const candidate = targetBuyerId.trim();
      const isWinner = item.winnerId === candidate;
      const hasThread = isWinner || !!(await tx.message.findFirst({
        where: { itemId, buyerId: candidate },
        select: { id: true },
      }));
      if (!hasThread) {
        throw new MarketError("Buyer conversation not found.", 404);
      }
      buyerId = candidate;
    } else {
      const isWinner = item.winnerId === viewerId;
      if (item.status !== "LIVE" && !isWinner) {
        throw new MarketError("This listing has closed. Only the seller and buyer can continue chatting.", 403);
      }
      buyerId = viewerId;
    }

    const text = typeof body === "string" ? body.trim() : "";
    if (!text || text.length > 500) {
      throw new MarketError("Enter a message between 1 and 500 characters.", 400);
    }
    const created = await tx.message.create({
      data: { itemId, buyerId, senderId: viewerId, body: text },
      select: { id: true },
    });
    return { id: created.id, buyerId, message: "Message sent." };
  });
}

export async function updateOwnListing(itemId: string, viewerId: string, input: unknown) {
  if (typeof input !== "object" || !input) {
    throw new MarketError("Provide valid listing fields to update.", 400);
  }
  const body = input as Record<string, unknown>;
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({
      where: { id: itemId },
      include: { _count: { select: { bids: true } } },
    });
    if (!item) throw new MarketError("Listing not found.", 404);
    if (item.sellerId !== viewerId) throw new MarketError("Only the seller can edit this listing.", 403);
    if (item.status !== "LIVE") throw new MarketError("Closed or sold listings cannot be edited.", 409);

    const data: Prisma.ItemUpdateInput = {};

    if (body.title !== undefined) {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!title || title.length > 90) throw new MarketError("Title must be 1 to 90 characters.", 400);
      data.title = title;
    }

    if (body.description !== undefined) {
      const description = typeof body.description === "string" ? body.description.trim() : "";
      if (!description || description.length > 1600) {
        throw new MarketError("Description must be 1 to 1,600 characters.", 400);
      }
      data.description = description;
    }

    if (body.condition !== undefined) {
      if (typeof body.condition !== "string" || !Object.values(Condition).includes(body.condition as Condition)) {
        throw new MarketError("Choose a valid item condition.", 400);
      }
      data.condition = body.condition as Condition;
    }

    if (body.price !== undefined && item.saleType !== "PASS_IT_ON") {
      const price = Number(body.price);
      if (!Number.isSafeInteger(price) || price < 1 || price > 1_000_000) {
        throw new MarketError("Enter a whole amount from ฿1 to ฿1,000,000.", 400);
      }
      if (price !== item.startPrice) {
        if (isAuction(item) && item._count.bids > 0) {
          throw new MarketError("Cannot change the price after bids have been placed.", 409);
        }
        data.startPrice = price;
      }
    }

    if (!Object.keys(data).length) {
      return { message: "No changes to save." };
    }

    await tx.item.update({ where: { id: itemId }, data });
    return { message: "Listing updated." };
  });
}

export async function removeOwnListing(itemId: string, viewerId: string) {
  return marketTransaction(async tx => {
    const item = await tx.item.findUnique({
      where: { id: itemId },
      select: { id: true, sellerId: true, status: true, photoUrl: true },
    });
    if (!item) throw new MarketError("Listing not found.", 404);
    if (item.sellerId !== viewerId) throw new MarketError("Only the seller can remove this listing.", 403);
    if (item.status === "SOLD" || item.status === "RESERVED") {
      throw new MarketError("Sold or reserved listings cannot be removed.", 409);
    }
    await tx.item.delete({ where: { id: itemId } });
    return { id: item.id, photoUrl: item.photoUrl };
  });
}

export const TOPUP_MIN = 1;
export const TOPUP_MAX = 100_000;

export async function topUpDemoCoins(userId: string, amount: unknown) {
  if (
    typeof amount !== "number" ||
    !Number.isSafeInteger(amount) ||
    amount < TOPUP_MIN ||
    amount > TOPUP_MAX
  ) {
    throw new MarketError(`Enter a whole-number top-up amount between ฿${TOPUP_MIN} and ฿${TOPUP_MAX.toLocaleString("en-US")}.`, 400);
  }
  return marketTransaction(async tx => {
    const updated = await tx.user.update({
      where: { id: userId },
      data: { walletBalance: { increment: amount } },
      select: { walletBalance: true },
    });
    await tx.walletTransaction.create({
      data: { userId, type: "TOPUP", amount },
    });
    return { walletBalance: updated.walletBalance, added: amount };
  });
}
