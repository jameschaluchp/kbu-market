import { redirect } from "next/navigation";
import { AdminPanel, type AdminListingRow, type AdminUserRow } from "@/components/admin-panel";
import { isAdminUser } from "@/lib/auth";
import { ensureUserSchema, prisma } from "@/lib/db";
import { settleExpired } from "@/lib/market";
import { getViewer } from "@/lib/session";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await ensureUserSchema();
  const viewer = await getViewer();
  if (!viewer || !isAdminUser(viewer)) {
    redirect("/");
  }

  await settleExpired();

  const [userCount, listingCount, liveAuctionCount, bidCount, coinSum, rawUsers, rawListings] = await Promise.all([
    prisma.user.count(),
    prisma.item.count(),
    prisma.item.count({
      where: { status: "LIVE", saleType: { in: ["AUCTION", "FLASH_AUCTION"] } },
    }),
    prisma.bid.count(),
    prisma.user.aggregate({ _sum: { walletBalance: true } }),
    prisma.user.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 200,
      select: {
        id: true,
        name: true,
        email: true,
        studentId: true,
        role: true,
        faculty: true,
        campus: true,
        verified: true,
        walletBalance: true,
        isDemo: true,
      },
    }),
    prisma.item.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 200,
      include: {
        seller: { select: { name: true } },
        bids: { select: { amount: true }, orderBy: { amount: "desc" }, take: 1 },
        _count: { select: { bids: true } },
      },
    }),
  ]);

  const users: AdminUserRow[] = rawUsers;
  const listings: AdminListingRow[] = rawListings.map(item => ({
    id: item.id,
    title: item.title,
    sellerName: item.seller.name,
    saleType: item.saleType,
    status: item.status,
    campus: item.campus,
    price: item.finalPrice ?? item.bids[0]?.amount ?? item.startPrice,
    bidCount: item._count.bids,
  }));

  return (
    <AdminPanel
      totals={{
        users: userCount,
        listings: listingCount,
        liveAuctions: liveAuctionCount,
        bids: bidCount,
        coinsInCirculation: coinSum._sum.walletBalance ?? 0,
      }}
      users={users}
      listings={listings}
    />
  );
}
