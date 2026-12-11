import { coins } from "@/lib/catalog";
import { COMMUNITY_FUND_RATE } from "./factors";

interface ImpactMetricsProps {
  itemsReused: number;
  wasteSavedKg: number;
  co2AvoidedKg: number;
  auctionTotalCoins: number;
  communityFundCoins: number;
}

const decimal = new Intl.NumberFormat("en-TH", { maximumFractionDigits: 1 });

export function ImpactMetricCards({ itemsReused, wasteSavedKg, co2AvoidedKg, auctionTotalCoins, communityFundCoins }: ImpactMetricsProps) {
  const metrics = [
    { label: "Items reused", value: coins(itemsReused), detail: "Sales and free reservations" },
    { label: "Estimated kg saved", value: decimal.format(wasteSavedKg), unit: "kg", detail: "Waste diverted" },
    { label: "Estimated CO₂e avoided", value: decimal.format(co2AvoidedKg), unit: "kg", detail: "Estimated emissions savings" },
    { label: "Community fund estimate", value: decimal.format(communityFundCoins), unit: "coins",
      detail: `${Math.round(COMMUNITY_FUND_RATE * 100)}% of ${coins(auctionTotalCoins)} coins in settled auctions` },
  ];
  return <section aria-label="Campus impact totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {metrics.map(({ label, value, unit, detail }) => <article key={label} className="panel grid content-start gap-1 p-3 sm:p-4">
      <h2 className="text-sm font-medium">{label}</h2>
      <p className="text-2xl font-bold tabular-nums sm:text-3xl">{value} {unit && <span className="text-xs font-normal text-muted-foreground">{unit}</span>}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </article>)}
  </section>;
}
