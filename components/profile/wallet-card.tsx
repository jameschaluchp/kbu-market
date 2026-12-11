import Link from "next/link";
import { Wallet } from "lucide-react";
import type { WalletTransactionType } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
import { WalletTopUp } from "@/components/profile/wallet-topup";
import { Badge } from "@/components/ui/badge";
import { coins } from "@/lib/catalog";
import { getMessages, type Locale } from "@/lib/i18n";

export interface WalletEntry {
  id: string;
  type: WalletTransactionType;
  amount: number;
  createdAt: string;
  itemId: string | null;
  itemTitle: string | null;
}

interface WalletCardProps {
  balance: number;
  heldCoins: number;
  transactions: WalletEntry[];
  locale?: Locale;
}

export function WalletCard({ balance, heldCoins, transactions, locale = "th" }: WalletCardProps) {
  const t = getMessages(locale);
  const available = Math.max(0, balance - heldCoins);
  const dateFormatter = new Intl.DateTimeFormat(locale === "th" ? "th-TH" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });

  function entryLabel(entry: WalletEntry) {
    if (entry.type === "STARTER") return t.wallet.starterCoins;
    if (entry.type === "TOPUP") return t.wallet.topUpCoins;
    const prefix = entry.type === "SALE" ? t.wallet.salePrefix : t.wallet.purchasePrefix;
    return prefix + (entry.itemTitle ?? t.wallet.campusItem);
  }

  return (
    <section id="wallet" aria-labelledby="wallet-heading" className="space-y-5">
      <div className="rounded-2xl bg-[#fff7f2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="wallet-heading" className="flex items-center gap-2 text-base font-semibold">
            <Wallet size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.wallet.title}
          </h2>
          <Badge className="bg-white/90 text-[#7c3413]">{t.wallet.demoBadge}</Badge>
        </div>
        <p className="mt-3 text-4xl leading-none font-bold tracking-tight tabular-nums text-foreground">
          {coins(balance)}{" "}
          <span className="text-sm font-medium text-muted-foreground">{t.wallet.coinsUnit}</span>
        </p>
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-primary/15 pt-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">{t.wallet.availableToBid}</dt>
            <dd className="font-semibold tabular-nums">
              {coins(available)} {t.wallet.coinsUnit}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t.wallet.heldInBids}</dt>
            <dd className="font-semibold tabular-nums">
              {coins(heldCoins)} {t.wallet.coinsUnit}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t.wallet.note}</p>
        <WalletTopUp />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 pb-2">
          <h3 className="text-sm font-semibold">{t.wallet.recentTransactions}</h3>
          <span className="text-xs text-muted-foreground">{t.wallet.entryCount(transactions.length)}</span>
        </div>
        {transactions.length ? (
          <ul className="divide-y divide-border">
            {transactions.map(entry => {
              const label = entryLabel(entry);
              const positive = entry.amount > 0;
              return (
                <li key={entry.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    {entry.itemId ? (
                      <Link href={`/items/${entry.itemId}`} className="block break-words font-medium hover:text-primary hover:underline">
                        {label}
                      </Link>
                    ) : (
                      <p className="break-words font-medium">{label}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {dateFormatter.format(new Date(entry.createdAt))}
                    </p>
                  </div>
                  <p className={`shrink-0 font-semibold tabular-nums ${positive ? "text-primary" : "text-foreground"}`}>
                    {positive ? "+" : "−"}
                    {coins(Math.abs(entry.amount))}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-4 text-sm text-muted-foreground">{t.wallet.empty}</p>
        )}
      </div>
    </section>
  );
}
