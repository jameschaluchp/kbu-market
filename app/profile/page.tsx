import { redirect } from "next/navigation";
import { ActivityTabs, type ProfileBid, type ProfileListing, type ProfileWin } from "@/components/profile/activity-tabs";
import { UserInfoCard } from "@/components/profile/user-info-card";
import { WalletCard, type WalletEntry } from "@/components/profile/wallet-card";
import { prisma } from "@/lib/db";
import { getLocale } from "@/lib/locale-server";
import { settleExpired } from "@/lib/market";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function Profile() {
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  if (!viewer) redirect("/signup?returnTo=%2Fprofile");
  await settleExpired();

  const [account, rawListings, rawBids, rawWins, rawLedger, activeBidItems] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: viewer.id },
      select: { walletBalance: true },
    }),
    prisma.item.findMany({
      where: { sellerId: viewer.id },
      include: {
        bids: { select: { amount: true }, orderBy: { amount: "desc" }, take: 1 },
        _count: { select: { bids: true, messages: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.bid.findMany({
      where: { bidderId: viewer.id },
      distinct: ["itemId"],
      orderBy: [{ amount: "desc" }, { createdAt: "desc" }],
      take: 30,
      include: {
        item: {
          include: {
            bids: { select: { bidderId: true, amount: true }, orderBy: { amount: "desc" }, take: 1 },
          },
        },
      },
    }),
    prisma.item.findMany({
      where: { winnerId: viewer.id },
      include: { seller: { select: { name: true, lineId: true } } },
      orderBy: [{ settledAt: "desc" }, { createdAt: "desc" }],
      take: 30,
    }),
    prisma.walletTransaction.findMany({
      where: { userId: viewer.id },
      include: { item: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.item.findMany({
      where: {
        status: "LIVE",
        bids: { some: { bidderId: viewer.id } },
      },
      select: {
        bids: { select: { bidderId: true, amount: true }, orderBy: { amount: "desc" }, take: 1 },
      },
    }),
  ]);

  const heldCoins = activeBidItems.reduce((sum, item) => {
    const top = item.bids[0];
    return top && top.bidderId === viewer.id ? sum + top.amount : sum;
  }, 0);

  const listings: ProfileListing[] = rawListings.map(item => ({
    id: item.id,
    title: item.title,
    photoUrl: item.photoUrl,
    saleType: item.saleType,
    status: item.status,
    campus: item.campus,
    price: item.finalPrice ?? item.bids[0]?.amount ?? item.startPrice,
    bidCount: item._count.bids,
    messageCount: item._count.messages,
  }));

  rawBids.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const bids: ProfileBid[] = rawBids.map(({ id, amount, item }) => {
    const topBid = item.bids[0];
    const status: ProfileBid["status"] =
      item.status === "LIVE"
        ? topBid?.bidderId === viewer.id
          ? "Leading"
          : "Outbid"
        : item.winnerId === viewer.id
          ? "Won"
          : "Closed";

    return {
      id,
      itemId: item.id,
      title: item.title,
      photoUrl: item.photoUrl,
      yourBid: amount,
      currentPrice: item.finalPrice ?? topBid?.amount ?? item.startPrice,
      status,
    };
  });

  const wins: ProfileWin[] = rawWins.map(item => ({
    id: item.id,
    title: item.title,
    photoUrl: item.photoUrl,
    saleType: item.saleType,
    status: item.status,
    campus: item.campus,
    finalPrice: item.finalPrice ?? 0,
    dropOffPoint: item.dropOffPoint,
    dropOffTime: item.dropOffTime,
    sellerName: item.seller.name,
    sellerLineId: item.seller.lineId,
  }));

  const transactions: WalletEntry[] = rawLedger.map(entry => ({
    id: entry.id,
    type: entry.type,
    amount: entry.amount,
    createdAt: entry.createdAt.toISOString(),
    itemId: entry.item?.id ?? null,
    itemTitle: entry.item?.title ?? null,
  }));

  return (
    <div className="space-y-5">
      <UserInfoCard
        user={{
          name: viewer.name,
          email: viewer.email,
          role: viewer.role,
          studentId: viewer.studentId,
          faculty: viewer.faculty,
          campus: viewer.campus,
          lineId: viewer.lineId,
          verified: viewer.verified,
          isDemo: viewer.isDemo,
        }}
        locale={locale}
      />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <WalletCard
          balance={account.walletBalance}
          heldCoins={heldCoins}
          transactions={transactions}
          locale={locale}
        />
        <ActivityTabs listings={listings} bids={bids} wins={wins} />
      </div>
    </div>
  );
}
