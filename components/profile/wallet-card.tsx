import Link from "next/link";
import { Wallet } from "lucide-react";
import type { WalletTransactionType } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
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
    const prefix = entry.type === "SALE" ? t.wallet.salePrefix : t.wallet.purchasePrefix;
    return prefix + (entry.itemTitle ?? t.wallet.campusItem);
  }

  return <section aria-labelledby="wallet-heading" className="panel">
    <div className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="wallet-heading" className="flex items-center gap-2">
          <Wallet size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          {t.wallet.title}
        </h2>
        <Badge>{t.wallet.demoBadge}</Badge>
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums">
        {coins(balance)} <span className="text-sm font-normal text-muted-foreground">{t.wallet.coinsUnit}</span>
      </p>
      <dl className="my-3 grid grid-cols-2 gap-3 rounded-md border border-border bg-muted p-3 text-sm">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">{t.wallet.availableToBid}</dt>
          <dd className="font-semibold tabular-nums">{coins(available)} {t.wallet.coinsUnit}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">{t.wallet.heldInBids}</dt>
          <dd className="font-semibold tabular-nums">{coins(heldCoins)} {t.wallet.coinsUnit}</dd>
        </div>
      </dl>
      <p className="text-sm leading-normal text-muted-foreground">{t.wallet.note}</p>
    </div>

    <div className="border-t border-border p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">{t.wallet.recentTransactions}</h3>
        <span className="text-xs font-medium text-muted-foreground">{t.wallet.entryCount(transactions.length)}</span>
      </div>
      {transactions.length ? <ul className="mt-2 divide-y divide-border">
        {transactions.map(entry => {
          const label = entryLabel(entry);
          return <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              {entry.itemId
                ? <Link href={`/items/${entry.itemId}`} className="line-clamp-2 break-words text-sm font-semibold leading-tight hover:underline">{label}</Link>
                : <p className="line-clamp-2 break-words text-sm font-semibold leading-tight">{label}</p>}
              <p className="text-xs font-medium text-muted-foreground">{dateFormatter.format(new Date(entry.createdAt))}</p>
            </div>
            <p className="shrink-0 font-semibold tabular-nums">{entry.amount > 0 ? "+" : "−"}{coins(Math.abs(entry.amount))}</p>
          </li>;
        })}
      </ul> : <p className="mt-2 text-sm text-muted-foreground">{t.wallet.empty}</p>}
    </div>
  </section>;
}
