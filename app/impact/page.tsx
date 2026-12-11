import Link from "next/link";
import { ArrowUpRight, CirclePlus, Sprout } from "lucide-react";
import type { Campus, Category } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
      <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-dark to-primary px-6 py-7 text-primary-foreground sm:px-9 sm:py-9">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-24 size-72 rounded-full border-28 border-white/10" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-8 size-56 rounded-full bg-white/10" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-accent text-accent-foreground">Demo data</Badge>
              <Badge className="bg-white/15 text-white">
                <Sprout size={14} aria-hidden /> {liveCount} live {liveCount === 1 ? "listing" : "listings"} now
              </Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl">Community impact</h1>
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              Every second-hand textbook, uniform, and dorm item traded at Romklao and Pattanakarn reduces campus waste and grows the student community fund estimate.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/post"
              className={buttonVariants({
                className: "bg-accent text-accent-foreground hover:bg-accent/90",
              })}
            >
              <CirclePlus size={16} aria-hidden /> Post an item
            </Link>
            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                className: "border-white/25 bg-white/10 text-white hover:bg-white/20",
              })}
            >
              Browse market <ArrowUpRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
      </header>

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
