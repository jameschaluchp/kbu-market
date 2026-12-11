import Link from "next/link";
import type { Campus, Category } from "@prisma/client";
import { buttonVariants } from "@/components/ui/button";
import { DemoBanner } from "@/components/demo-banner";
import { ImpactBreakdown, type CampusStat, type CategoryStat } from "@/components/impact/campus-breakdown";
import { COMMUNITY_FUND_RATE, IMPACT_FACTORS } from "@/components/impact/factors";
import { ImpactMetricCards } from "@/components/impact/metric-cards";
import { campuses, categories } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { settleExpired } from "@/lib/market";

export const metadata = { title: "Community impact" };
export const dynamic = "force-dynamic";

export default async function Impact() {
  await settleExpired();
  const [groups, liveCount] = await Promise.all([
    prisma.item.groupBy({
      by: ["category", "campus", "saleType"],
      where: { status: { in: ["SOLD", "RESERVED"] }, winnerId: { not: null } },
      _count: { _all: true },
      _sum: { finalPrice: true },
    }),
    prisma.item.count({ where: { status: "LIVE" } }),
  ]);

  const campusTotals: Record<Campus, { items: number; wasteKg: number }> = {
    ROMKLAO: { items: 0, wasteKg: 0 },
    PATTANAKARN: { items: 0, wasteKg: 0 },
  };
  const categoryTotals = new Map<Category, { items: number; wasteKg: number; co2Kg: number }>();

  let itemsReused = 0;
  let wasteSavedKg = 0;
  let co2AvoidedKg = 0;
  let auctionTotalCoins = 0;

  for (const group of groups) {
    const count = group._count._all;
    const factor = IMPACT_FACTORS[group.category];
    const groupWaste = factor.wasteKg * count;
    const groupCo2 = factor.co2Kg * count;

    itemsReused += count;
    wasteSavedKg += groupWaste;
    co2AvoidedKg += groupCo2;

    campusTotals[group.campus].items += count;
    campusTotals[group.campus].wasteKg += groupWaste;

    const current = categoryTotals.get(group.category) ?? { items: 0, wasteKg: 0, co2Kg: 0 };
    categoryTotals.set(group.category, {
      items: current.items + count,
      wasteKg: current.wasteKg + groupWaste,
      co2Kg: current.co2Kg + groupCo2,
    });

    if (group.saleType === "AUCTION" || group.saleType === "FLASH_AUCTION") {
      auctionTotalCoins += group._sum.finalPrice ?? 0;
    }
  }

  const communityFundCoins = auctionTotalCoins * COMMUNITY_FUND_RATE;

  const campusStats: CampusStat[] = (Object.keys(campuses) as Campus[]).map(campus => ({
    campus,
    items: campusTotals[campus].items,
    wasteKg: campusTotals[campus].wasteKg,
  }));

  const categoryStats: CategoryStat[] = (Object.keys(categories) as Category[]).map(category => {
    const entry = categoryTotals.get(category) ?? { items: 0, wasteKg: 0, co2Kg: 0 };
    return {
      category,
      items: entry.items,
      wasteKg: entry.wasteKg,
      co2Kg: entry.co2Kg,
    };
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1.5">
          <h1>Community impact</h1>
          <p className="text-sm text-muted-foreground">{liveCount} live {liveCount === 1 ? "listing" : "listings"} across Romklao and Pattanakarn</p>
        </div>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Browse listings</Link>
      </header>

      <DemoBanner message="Illustrative campus reuse estimates and a simulated 10% community fund based on completed demo trades." />

      {itemsReused === 0 && (
        <section className="panel space-y-2 p-5 text-center sm:p-6">
          <h2>No completed trades yet</h2>
          <p className="text-sm text-muted-foreground">
            Once students finish an auction, Buy It Now sale, or Pass-it-on reservation, campus savings will appear here automatically.
          </p>
          <div className="pt-1">
            <Link href="/" className={buttonVariants()}>Explore live listings</Link>
          </div>
        </section>
      )}

      <ImpactMetricCards
        itemsReused={itemsReused}
        wasteSavedKg={wasteSavedKg}
        co2AvoidedKg={co2AvoidedKg}
        auctionTotalCoins={auctionTotalCoins}
        communityFundCoins={communityFundCoins}
      />

      <ImpactBreakdown
        totalItems={itemsReused}
        auctionTotalCoins={auctionTotalCoins}
        campusStats={campusStats}
        categoryStats={categoryStats}
      />
    </div>
  );
}
