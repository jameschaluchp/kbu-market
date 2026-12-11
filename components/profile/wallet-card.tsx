import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Coins, Lock, Sparkles } from "lucide-react";
import type { WalletTransactionType } from "@prisma/client";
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
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Bangkok",
});

function entryLabel(entry: WalletEntry) {
  if (entry.type === "STARTER") return "Starter KBU Coins";
  const prefix = entry.type === "SALE" ? "Sale: " : "Purchase: ";
  return prefix + (entry.itemTitle ?? "Campus item");
}

function EntryIcon({ type }: { type: WalletTransactionType }) {
  if (type === "STARTER") {
    return (
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/60 text-accent-foreground">
        <Sparkles size={16} aria-hidden />
      </span>
    );
  }
  if (type === "SALE") {
    return (
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
        <ArrowDownLeft size={16} aria-hidden />
      </span>
    );
  }
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-destructive/10 text-destructive">
      <ArrowUpRight size={16} aria-hidden />
    </span>
  );
}

export function WalletCard({ balance, heldCoins, transactions }: WalletCardProps) {
  const available = Math.max(0, balance - heldCoins);

  return (
    <section aria-labelledby="wallet-heading" className="panel overflow-hidden">
      <div className="bg-secondary p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="wallet-heading" className="flex items-center gap-2 text-lg sm:text-xl">
            <Coins size={20} className="text-primary" aria-hidden />
            KBU Coins wallet
          </h2>
          <Badge className="bg-card text-secondary-foreground">Demo data · Mock</Badge>
        </div>

        <p className="mt-3 text-4xl leading-none font-extrabold tracking-tight text-primary tabular-nums sm:text-5xl">
          {coins(balance)} <span className="text-base font-bold tracking-normal">coins</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-card/85 px-3 py-2.5">
            <p className="text-xs font-bold text-muted-foreground">Available to bid</p>
            <p className="mt-0.5 text-base font-extrabold text-foreground tabular-nums">
              {coins(available)} coins
            </p>
          </div>
          <div className="rounded-xl bg-card/85 px-3 py-2.5">
            <p className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
              <Lock size={12} className="text-primary" aria-hidden />
              Held in bids
            </p>
            <p className="mt-0.5 text-base font-extrabold text-foreground tabular-nums">
              {coins(heldCoins)} coins
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-secondary-foreground">
          Simulated demo currency with no cash value. Leading bids temporarily hold coins until you’re outbid or the auction settles.
        </p>
      </div>

      <div className="space-y-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold tracking-tight">Recent transactions</h3>
          <span className="text-xs font-bold text-muted-foreground">
            {transactions.length} {transactions.length === 1 ? "entry" : "entries"}
          </span>
        </div>

        {transactions.length ? (
          <ul className="divide-y divide-border">
            {transactions.map(entry => {
              const label = entryLabel(entry);
              const positive = entry.amount > 0;
              return (
                <li key={entry.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <EntryIcon type={entry.type} />
                    <div className="min-w-0">
                      {entry.itemId ? (
                        <Link
                          href={`/items/${entry.itemId}`}
                          className="block truncate font-bold text-foreground hover:text-primary hover:underline"
                        >
                          {label}
                        </Link>
                      ) : (
                        <p className="truncate font-bold text-foreground">{label}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {dateFormatter.format(new Date(entry.createdAt))}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`shrink-0 font-extrabold tabular-nums ${
                      positive ? "text-primary" : "text-destructive"
                    }`}
                  >
                    {positive ? "+" : "−"}
                    {coins(Math.abs(entry.amount))}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
            No transactions yet. Purchases and sales will appear in this mock ledger.
          </p>
        )}
      </div>
    </section>
  );
}
