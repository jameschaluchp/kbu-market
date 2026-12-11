import { Cloud, Recycle, Scale, Wallet } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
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
    { label: "Items reused", value: coins(itemsReused), detail: "Sales and free reservations", Icon: Recycle, accent: true },
    { label: "Estimated kg saved", value: decimal.format(wasteSavedKg), unit: "kg", detail: "Waste diverted", Icon: Scale, accent: false },
    { label: "Estimated CO₂e avoided", value: decimal.format(co2AvoidedKg), unit: "kg", detail: "Estimated emissions savings", Icon: Cloud, accent: false },
    { label: "Community fund estimate", value: decimal.format(communityFundCoins), unit: "coins",
      detail: `${Math.round(COMMUNITY_FUND_RATE * 100)}% of ${coins(auctionTotalCoins)} coins in settled auctions`, Icon: Wallet, accent: true },
  ];
  return <section aria-label="Campus impact totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {metrics.map(({ label, value, unit, detail, Icon, accent }) => <article key={label} className="panel grid content-start gap-1.5 p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">{label}</h2>
        <Icon size={17} strokeWidth={ICON_STROKE} aria-hidden className={accent ? "text-primary" : "text-muted-foreground"} />
      </div>
      <p className="text-2xl font-bold tabular-nums sm:text-3xl">{value} {unit && <span className="text-xs font-normal text-muted-foreground">{unit}</span>}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </article>)}
  </section>;
}
