"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  CirclePlus,
  Gavel,
  MapPin,
  MessageCircle,
  Package,
  Store,
  Trophy,
} from "lucide-react";
import type { Campus, ItemStatus, SaleType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { campuses, coins, saleTypes } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export interface ProfileListing {
  id: string;
  title: string;
  photoUrl: string;
  saleType: SaleType;
  status: ItemStatus;
  campus: Campus;
  price: number;
  bidCount: number;
}

export interface ProfileBid {
  id: string;
  itemId: string;
  title: string;
  photoUrl: string;
  yourBid: number;
  currentPrice: number;
  status: "Leading" | "Outbid" | "Won" | "Closed";
}

export interface ProfileWin {
  id: string;
  title: string;
  photoUrl: string;
  saleType: SaleType;
  status: ItemStatus;
  campus: Campus;
  finalPrice: number;
  dropOffPoint: string | null;
  sellerName: string;
  sellerLineId: string;
}

interface ActivityTabsProps {
  listings: ProfileListing[];
  bids: ProfileBid[];
  wins: ProfileWin[];
}

type TabKey = "listings" | "bids" | "wins";

const statusLabels: Record<ItemStatus, string> = {
  LIVE: "Live",
  SOLD: "Sold",
  RESERVED: "Reserved",
  ENDED: "Ended",
};

function statusBadgeClass(label: string) {
  if (label === "Live" || label === "Leading" || label === "Won") {
    return "bg-accent text-accent-foreground";
  }
  if (label === "Outbid") {
    return "bg-destructive/10 text-destructive";
  }
  if (label === "Drop-off set" || label === "Sold" || label === "Reserved") {
    return "bg-secondary text-primary";
  }
  return "bg-muted text-muted-foreground";
}

function ItemThumb({ photoUrl, title }: { photoUrl: string; title: string }) {
  return (
    <div className="size-14 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
      <img
        src={photoUrl}
        alt={title}
        loading="lazy"
        className="size-full object-cover"
      />
    </div>
  );
}

export function ActivityTabs({ listings, bids, wins }: ActivityTabsProps) {
  const [active, setActive] = useState<TabKey>("listings");

  const tabs: { key: TabKey; label: string; count: number; Icon: typeof Package }[] = [
    { key: "listings", label: "My listings", count: listings.length, Icon: Package },
    { key: "bids", label: "My bids", count: bids.length, Icon: Gavel },
    { key: "wins", label: "My wins", count: wins.length, Icon: Trophy },
  ];

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActive(tabs[(index + 1) % tabs.length].key);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActive(tabs[(index - 1 + tabs.length) % tabs.length].key);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(tabs[0].key);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(tabs[tabs.length - 1].key);
    }
  }

  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-border bg-muted/50 p-2">
        <div
          role="tablist"
          aria-label="Your marketplace activity"
          className="grid grid-cols-3 gap-1.5"
        >
          {tabs.map(({ key, label, count, Icon }, index) => {
            const selected = active === key;
            return (
              <button
                key={key}
                id={`profile-tab-${key}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`profile-panel-${key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(key)}
                onKeyDown={event => handleKeyDown(event, index)}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-extrabold transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-sm",
                  selected
                    ? "bg-card text-primary shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Icon size={16} aria-hidden />
                  <span>{label}</span>
                </span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] leading-none font-extrabold tabular-nums",
                    selected ? "bg-secondary text-primary" : "bg-border/70 text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {active === "listings" && (
          <div
            id="profile-panel-listings"
            role="tabpanel"
            aria-labelledby="profile-tab-listings"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg">My listings</h2>
                <p className="text-xs text-muted-foreground">Items you have posted on campus.</p>
              </div>
              <Link href="/post" className={buttonVariants({ variant: "secondary" })}>
                <CirclePlus size={16} aria-hidden /> Post an item
              </Link>
            </div>

            {listings.length ? (
              <ul className="divide-y divide-border">
                {listings.map(item => {
                  const statusLabel = statusLabels[item.status];
                  return (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        <ItemThumb photoUrl={item.photoUrl} title={item.title} />
                        <div className="min-w-0 space-y-0.5">
                          <Link
                            href={`/items/${item.id}`}
                            className="block truncate text-sm font-extrabold text-foreground hover:text-primary hover:underline"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {saleTypes[item.saleType]} ·{" "}
                            <span className="font-bold text-foreground tabular-nums">
                              {item.price === 0 ? "Free" : `${coins(item.price)} coins`}
                            </span>
                            {item.bidCount > 0 && ` · ${item.bidCount} ${item.bidCount === 1 ? "bid" : "bids"}`}
                          </p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin size={12} aria-hidden />
                            {campuses[item.campus]}
                          </p>
                        </div>
                      </div>
                      <Badge className={cn("shrink-0", statusBadgeClass(statusLabel))}>
                        {statusLabel}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-2xl bg-muted/60 p-6 text-center space-y-3">
                <p className="text-sm font-bold text-foreground">You haven’t posted any items yet.</p>
                <p className="text-xs text-muted-foreground">
                  Turn textbooks, calculators, or dorm gear into KBU Coins or pass them on for free.
                </p>
                <Link href="/post" className={buttonVariants()}>
                  <CirclePlus size={16} aria-hidden /> Post your first item
                </Link>
              </div>
            )}
          </div>
        )}

        {active === "bids" && (
          <div
            id="profile-panel-bids"
            role="tabpanel"
            aria-labelledby="profile-tab-bids"
            className="space-y-4"
          >
            <div>
              <h2 className="text-lg">My bids</h2>
              <p className="text-xs text-muted-foreground">
                Your highest offer on each auction you have joined.
              </p>
            </div>

            {bids.length ? (
              <ul className="divide-y divide-border">
                {bids.map(entry => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <ItemThumb photoUrl={entry.photoUrl} title={entry.title} />
                      <div className="min-w-0 space-y-0.5">
                        <Link
                          href={`/items/${entry.itemId}`}
                          className="block truncate text-sm font-extrabold text-foreground hover:text-primary hover:underline"
                        >
                          {entry.title}
                        </Link>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          Your bid:{" "}
                          <span className="font-bold text-foreground">
                            {coins(entry.yourBid)} coins
                          </span>
                          {entry.currentPrice > entry.yourBid && (
                            <> · Top bid: {coins(entry.currentPrice)} coins</>
                          )}
                        </p>
                      </div>
                    </div>
                    <Badge className={cn("shrink-0", statusBadgeClass(entry.status))}>
                      {entry.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl bg-muted/60 p-6 text-center space-y-3">
                <p className="text-sm font-bold text-foreground">No bids placed yet.</p>
                <p className="text-xs text-muted-foreground">
                  Jump into a flash auction or standard listing to start bidding.
                </p>
                <Link href="/" className={buttonVariants({ variant: "secondary" })}>
                  <Store size={16} aria-hidden /> Browse live auctions
                </Link>
              </div>
            )}
          </div>
        )}

        {active === "wins" && (
          <div
            id="profile-panel-wins"
            role="tabpanel"
            aria-labelledby="profile-tab-wins"
            className="space-y-4"
          >
            <div>
              <h2 className="text-lg">My wins &amp; pickups</h2>
              <p className="text-xs text-muted-foreground">
                Items you won, bought, or reserved. Contact the seller via LINE to arrange handover.
              </p>
            </div>

            {wins.length ? (
              <ul className="divide-y divide-border">
                {wins.map(item => {
                  const pickupLabel = item.dropOffPoint ? "Drop-off set" : "Arrange pickup";
                  return (
                    <li key={item.id} className="space-y-2.5 py-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <ItemThumb photoUrl={item.photoUrl} title={item.title} />
                          <div className="min-w-0 space-y-0.5">
                            <Link
                              href={`/items/${item.id}`}
                              className="block truncate text-sm font-extrabold text-foreground hover:text-primary hover:underline"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              {saleTypes[item.saleType]} ·{" "}
                              <span className="font-bold text-foreground">
                                {item.finalPrice > 0 ? `${coins(item.finalPrice)} coins` : "Free"}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Badge className={cn("shrink-0", statusBadgeClass(pickupLabel))}>
                          {pickupLabel}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-muted/70 px-3 py-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <MessageCircle size={13} className="text-primary" aria-hidden />
                          {item.sellerName}: <strong className="text-foreground">{item.sellerLineId}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-primary" aria-hidden />
                          {item.dropOffPoint
                            ? `${campuses[item.campus]} · ${item.dropOffPoint}`
                            : `${campuses[item.campus]} · Choose drop-off in listing`}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="rounded-2xl bg-muted/60 p-6 text-center space-y-3">
                <p className="text-sm font-bold text-foreground">No wins or reservations yet.</p>
                <p className="text-xs text-muted-foreground">
                  Items you win, buy now, or reserve via Pass-it-on will appear here with seller LINE details.
                </p>
                <Link href="/" className={buttonVariants({ variant: "secondary" })}>
                  <Store size={16} aria-hidden /> Explore marketplace
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
