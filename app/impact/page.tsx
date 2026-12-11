import Link from "next/link";
import type { Campus, Category } from "@prisma/client";
import { buttonVariants } from "@/components/ui/button";
import { DemoBanner } from "@/components/demo-banner";
import { ImpactBreakdown, type CampusStat, type CategoryStat } from "@/components/impact/campus-breakdown";
import { COMMUNITY_FUND_RATE, IMPACT_FACTORS } from "@/components/impact/factors";
import { ImpactMetricCards } from "@/components/impact/metric-cards";
import { ImpactMethodology } from "@/components/impact/methodology";
import { campuses, categories } from "@/lib/catalog";
import { ensureUserSchema, prisma } from "@/lib/db";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale-server";
import { settleExpired } from "@/lib/market";

export const metadata = { title: "Community impact" };
export const dynamic = "force-dynamic";

export default async function Impact() {
  await ensureUserSchema();
  await settleExpired();
  const [groups, liveCount, locale] = await Promise.all([
    prisma.item.groupBy({
      by: ["category", "campus", "saleType"],
      where: { status: { in: ["SOLD", "RESERVED"] }, winnerId: { not: null } },
      _count: { _all: true },
      _sum: { finalPrice: true },
    }),
    prisma.item.count({ where: { status: "LIVE" } }),
    getLocale(),
  ]);
  const t = getMessages(locale);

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
      <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <h1>{t.impact.title}</h1>
          <p className="text-sm text-muted-foreground">{t.impact.liveListingsSummary(liveCount)}</p>
        </div>
        <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary hover:underline">
          {t.impact.browseListings} →
        </Link>
      </header>

      <DemoBanner locale={locale} message={t.impact.demoMessage} />

      {itemsReused === 0 && (
        <section className="panel space-y-2 p-5 text-center sm:p-6">
          <h2>{t.impact.emptyTitle}</h2>
          <p className="text-sm text-muted-foreground">{t.impact.emptyBody}</p>
          <div className="pt-1">
            <Link href="/" className={buttonVariants()}>{t.impact.exploreLive}</Link>
          </div>
        </section>
      )}

      <ImpactMetricCards
        itemsReused={itemsReused}
        wasteSavedKg={wasteSavedKg}
        co2AvoidedKg={co2AvoidedKg}
        auctionTotalCoins={auctionTotalCoins}
        communityFundCoins={communityFundCoins}
        locale={locale}
      />

      <ImpactBreakdown
        totalItems={itemsReused}
        auctionTotalCoins={auctionTotalCoins}
        campusStats={campusStats}
        categoryStats={categoryStats}
        locale={locale}
      />

      <ImpactMethodology locale={locale} />
    </div>
  );
}
