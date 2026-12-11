import { Cloud, Coins, Recycle, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
const whole = new Intl.NumberFormat("en-TH", { maximumFractionDigits: 0 });

export function ImpactMetricCards({
  itemsReused,
  wasteSavedKg,
  co2AvoidedKg,
  auctionTotalCoins,
  communityFundCoins,
}: ImpactMetricsProps) {
  const fundPercent = Math.round(COMMUNITY_FUND_RATE * 100);

  return (
    <section aria-label="Campus impact highlights" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <article className="panel flex flex-col justify-between gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
            <Recycle size={20} aria-hidden />
          </span>
          <Badge>Reused</Badge>
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground">Items reused</p>
          <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
            {whole.format(itemsReused)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Completed sales and free Pass-it-on reservations
          </p>
        </div>
      </article>

      <article className="panel flex flex-col justify-between gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
            <Scale size={20} aria-hidden />
          </span>
          <Badge>Waste</Badge>
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground">Estimated kg saved</p>
          <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
            {decimal.format(wasteSavedKg)}
            <span className="ml-1.5 text-base font-extrabold tracking-normal">kg</span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Estimated campus waste kept out of landfill
          </p>
        </div>
      </article>

      <article className="panel flex flex-col justify-between gap-3 border-primary/20 bg-secondary/45 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Coins size={20} aria-hidden />
          </span>
          <Badge className="bg-accent text-accent-foreground">{fundPercent}% fund</Badge>
        </div>
        <div>
          <p className="text-xs font-bold text-secondary-foreground">Community fund estimate</p>
          <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
            {decimal.format(communityFundCoins)}
            <span className="ml-1.5 text-base font-extrabold tracking-normal">coins</span>
          </p>
          <p className="mt-2 text-xs text-secondary-foreground tabular-nums">
            {fundPercent}% of {coins(auctionTotalCoins)} coins in settled auctions
          </p>
        </div>
      </article>

      <article className="panel flex flex-col justify-between gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
            <Cloud size={20} aria-hidden />
          </span>
          <Badge>Emissions</Badge>
        </div>
        <div>
          <p className="text-xs font-bold text-muted-foreground">Estimated CO₂e avoided</p>
          <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
            {decimal.format(co2AvoidedKg)}
            <span className="ml-1.5 text-base font-extrabold tracking-normal">kg</span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Illustrative lifecycle savings per category
          </p>
        </div>
      </article>
    </section>
  );
}
