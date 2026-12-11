import { Cloud, Recycle, Scale, Wallet } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { baht, coins } from "@/lib/catalog";
import { getMessages, type Locale } from "@/lib/i18n";
import { COMMUNITY_FUND_RATE } from "./factors";

interface ImpactMetricsProps {
  itemsReused: number;
  wasteSavedKg: number;
  co2AvoidedKg: number;
  auctionTotalCoins: number;
  communityFundCoins: number;
  locale?: Locale;
}

const decimal = new Intl.NumberFormat("en-TH", { maximumFractionDigits: 1 });

export function ImpactMetricCards({
  itemsReused,
  wasteSavedKg,
  co2AvoidedKg,
  auctionTotalCoins,
  communityFundCoins,
  locale = "th",
}: ImpactMetricsProps) {
  const t = getMessages(locale);
  const kgUnit = locale === "th" ? "กก." : "kg";
  const pct = Math.round(COMMUNITY_FUND_RATE * 100);
  const metrics = [
    { label: t.impact.itemsReused, value: coins(itemsReused), detail: t.impact.itemsReusedDetail, Icon: Recycle, accent: true },
    { label: t.impact.kgSaved, value: decimal.format(wasteSavedKg), unit: kgUnit, detail: t.impact.kgSavedDetail, Icon: Scale, accent: false },
    { label: t.impact.co2Avoided, value: decimal.format(co2AvoidedKg), unit: kgUnit, detail: t.impact.co2AvoidedDetail, Icon: Cloud, accent: false },
    { label: t.impact.communityFund, value: "฿" + decimal.format(communityFundCoins), detail: t.impact.communityFundDetail(pct, baht(auctionTotalCoins)), Icon: Wallet, accent: true },
  ];
  return <section aria-label={t.impact.title} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {metrics.map(({ label, value, unit, detail, Icon, accent }) => (
      <article
        key={label}
        className={`grid content-start gap-1.5 rounded-2xl p-4 sm:p-5 ${
          accent ? "bg-[#fff7f2]" : "bg-muted/65"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</h2>
          <Icon size={17} strokeWidth={ICON_STROKE} aria-hidden className={accent ? "shrink-0 text-primary" : "shrink-0 text-muted-foreground"} />
        </div>
        <p className="mt-0.5 text-3xl leading-none font-bold tracking-tight tabular-nums sm:text-4xl">
          {value} {unit && <span className="text-xs font-medium tracking-normal text-muted-foreground">{unit}</span>}
        </p>
        <p className="text-xs text-muted-foreground">{detail}</p>
      </article>
    ))}
  </section>;
}
