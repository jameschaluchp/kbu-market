import { MapPin, Wallet } from "lucide-react";
import type { Campus, Category } from "@prisma/client";
import { CategoryIcon, ICON_STROKE } from "@/components/icons";
import { baht } from "@/lib/catalog";
import { getMessages, type Locale } from "@/lib/i18n";
import { COMMUNITY_FUND_RATE, IMPACT_FACTORS } from "./factors";

export interface CampusStat {
  campus: Campus;
  items: number;
  wasteKg: number;
}

export interface CategoryStat {
  category: Category;
  items: number;
  wasteKg: number;
  co2Kg: number;
}

interface ImpactBreakdownProps {
  totalItems: number;
  auctionTotalCoins: number;
  campusStats: CampusStat[];
  categoryStats: CategoryStat[];
  locale?: Locale;
}

const decimal = new Intl.NumberFormat("en-TH", { maximumFractionDigits: 1 });

export function ImpactBreakdown({
  totalItems,
  auctionTotalCoins,
  campusStats,
  categoryStats,
  locale = "th",
}: ImpactBreakdownProps) {
  const t = getMessages(locale);
  const fundPercent = Math.round(COMMUNITY_FUND_RATE * 100);

  return (
    <div className="grid gap-8 border-t border-border pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <section className="space-y-5">
        <h2 className="flex items-center gap-2 text-lg">
          <MapPin size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          {t.impact.reuseByCampus}
        </h2>

        <div className="space-y-4">
          {campusStats.map(stat => {
            const share = totalItems > 0 ? Math.round((stat.items / totalItems) * 100) : 0;
            return (
              <div key={stat.campus} className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{t.campuses[stat.campus]}</p>
                  <p className="text-sm font-semibold text-foreground tabular-nums">
                    {t.impact.itemCount(stat.items)}{" "}
                    <span className="text-xs font-medium text-muted-foreground">({share}%)</span>
                  </p>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${share}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {t.impact.wasteSavedLabel(decimal.format(stat.wasteKg))}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#fff7f2] p-4 text-xs leading-relaxed text-[#7c3413]">
          <p className="flex items-center gap-1.5 font-semibold text-foreground">
            <Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.impact.aboutFundTitle(fundPercent)}
          </p>
          <p className="mt-1.5">
            {t.impact.aboutFundBody(fundPercent, baht(auctionTotalCoins))}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg">{t.impact.categoryBreakdown}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t.impact.categoryBreakdownSubtitle}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th scope="col" className="py-2.5 pr-3">{t.impact.colCategory}</th>
                <th scope="col" className="px-2 py-2.5 text-right">{t.impact.colItems}</th>
                <th scope="col" className="px-2 py-2.5 text-right">{t.impact.colKgPerItem}</th>
                <th scope="col" className="px-2 py-2.5 text-right">{t.impact.colSavedKg}</th>
                <th scope="col" className="py-2.5 pl-2 text-right">{t.impact.colCo2Kg}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border tabular-nums">
              {categoryStats.map(row => (
                <tr key={row.category} className={row.items > 0 ? "text-foreground" : "text-muted-foreground"}>
                  <th scope="row" className="py-2.5 pr-3 font-medium">
                    <span className="inline-flex items-center gap-2">
                      <CategoryIcon category={row.category} size={16} className={row.items > 0 ? "text-primary" : "text-muted-foreground"} />
                      {t.categories[row.category]}
                    </span>
                  </th>
                  <td className="px-2 text-right font-semibold">{row.items}</td>
                  <td className="px-2 text-right">{IMPACT_FACTORS[row.category].wasteKg.toFixed(1)}</td>
                  <td className="px-2 text-right font-medium text-foreground">{decimal.format(row.wasteKg)}</td>
                  <td className="pl-2 text-right">{decimal.format(row.co2Kg)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
