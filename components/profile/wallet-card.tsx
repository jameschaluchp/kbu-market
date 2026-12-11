import Link from "next/link";
import { Wallet } from "lucide-react";
import type { WalletTransactionType } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { coins } from "@/lib/catalog";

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
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok",
});

function entryLabel(entry: WalletEntry) {
  if (entry.type === "STARTER") return "Starter KBU Coins";
  const prefix = entry.type === "SALE" ? "Sale: " : "Purchase: ";
  return prefix + (entry.itemTitle ?? "Campus item");
}

export function WalletCard({ balance, heldCoins, transactions }: WalletCardProps) {
  const available = Math.max(0, balance - heldCoins);

  return <section aria-labelledby="wallet-heading" className="panel">
    <div className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="wallet-heading" className="flex items-center gap-2">
          <Wallet size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          KBU Coins wallet
        </h2>
        <Badge>Demo data</Badge>
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums">{coins(balance)} <span className="text-sm font-normal text-muted-foreground">coins</span></p>
      <dl className="my-3 grid grid-cols-2 gap-3 rounded-md border border-border bg-muted p-3 text-sm">
        <div><dt className="text-muted-foreground">Available to bid</dt><dd className="font-semibold tabular-nums">{coins(available)} coins</dd></div>
        <div><dt className="text-muted-foreground">Held in bids</dt><dd className="font-semibold tabular-nums">{coins(heldCoins)} coins</dd></div>
      </dl>
      <p className="text-xs text-muted-foreground">Demo currency. A leading bid holds coins until someone outbids you or the auction settles.</p>
    </div>

    <div className="border-t border-border p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold">Recent transactions</h3>
        <span className="text-xs text-muted-foreground">{transactions.length} {transactions.length === 1 ? "entry" : "entries"}</span>
      </div>
      {transactions.length ? <ul className="mt-2 divide-y divide-border">
        {transactions.map(entry => {
          const label = entryLabel(entry);
          return <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              {entry.itemId
                ? <Link href={`/items/${entry.itemId}`} className="block break-words font-medium hover:underline">{label}</Link>
                : <p className="break-words font-medium">{label}</p>}
              <p className="text-xs text-muted-foreground">{dateFormatter.format(new Date(entry.createdAt))}</p>
            </div>
            <p className="shrink-0 font-semibold tabular-nums">{entry.amount > 0 ? "+" : "−"}{coins(Math.abs(entry.amount))}</p>
          </li>;
        })}
      </ul> : <p className="mt-2 text-sm text-muted-foreground">No transactions yet.</p>}
    </div>
  </section>;
}
