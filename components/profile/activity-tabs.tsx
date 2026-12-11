"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Gavel, MapPin, Package, Trophy } from "lucide-react";
import type { Campus, ItemStatus, SaleType } from "@prisma/client";
import { ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { ListingPhoto } from "@/components/listing-photo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { baht } from "@/lib/catalog";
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
  sellerLineId: string | null;
}

interface ActivityTabsProps {
  listings: ProfileListing[];
  bids: ProfileBid[];
  wins: ProfileWin[];
}

type TabKey = "listings" | "bids" | "wins";

function ItemThumb({ photoUrl, title }: { photoUrl: string; title: string }) {
  return (
    <div className="size-14 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
      <ListingPhoto url={photoUrl} alt={title} eager className="size-full" />
    </div>
  );
}

export function ActivityTabs({ listings, bids, wins }: ActivityTabsProps) {
  const { t } = useLanguage();
  const [active, setActive] = useState<TabKey>("listings");

  const tabs: { key: TabKey; label: string; count: number; Icon: typeof Package }[] = [
    { key: "listings", label: t.profile.myListings, count: listings.length, Icon: Package },
    { key: "bids", label: t.profile.myBids, count: bids.length, Icon: Gavel },
    { key: "wins", label: t.profile.myWins, count: wins.length, Icon: Trophy },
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
                  "flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center text-xs font-semibold leading-tight transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-sm sm:leading-normal",
                  selected
                    ? "border-b-2 border-primary bg-card text-foreground"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <span className="flex max-w-full min-w-0 items-center justify-center gap-1">
                  <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden className={"shrink-0 " + (selected ? "text-primary" : "text-muted-foreground")} />
                  <span className="min-w-0 truncate">{label}</span>
                </span>
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-sm px-1.5 py-0.5 text-xs leading-none font-semibold tabular-nums",
                    selected ? "bg-secondary text-foreground" : "bg-border/70 text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {active === "listings" && (
          <div
            id="profile-panel-listings"
            role="tabpanel"
            aria-labelledby="profile-tab-listings"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2>{t.profile.myListings}</h2>
                <p className="text-xs font-medium text-muted-foreground">{t.profile.listingsSubtitle}</p>
              </div>
              <Link href="/post" className={buttonVariants({ variant: "secondary" })}>
                {t.profile.postItem}
              </Link>
            </div>

            {listings.length ? (
              <ul className="divide-y divide-border">
                {listings.map(item => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <ItemThumb photoUrl={item.photoUrl} title={item.title} />
                      <div className="min-w-0 space-y-0.5">
                        <Link
                          href={`/items/${item.id}`}
                          className="line-clamp-2 break-words text-sm font-semibold leading-tight text-foreground hover:underline sm:text-base"
                        >
                          {item.title}
                        </Link>
                        <p className="flex flex-wrap items-center gap-1 text-xs font-medium text-muted-foreground">
                          <SaleTypeIcon saleType={item.saleType} size={16} />
                          {t.saleTypes[item.saleType]} ·{" "}
                          <span className="font-semibold tabular-nums text-foreground">
                            {item.price === 0 ? t.feed.free : baht(item.price)}
                          </span>
                          {item.bidCount > 0 && ` · ${t.feed.bidCount(item.bidCount)}`}
                        </p>
                        <p className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                          <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
                          {t.campuses[item.campus]}
                        </p>
                      </div>
                    </div>
                    <Badge className="shrink-0">{t.statuses[item.status]}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-3 rounded-md bg-muted/60 p-6 text-center">
                <p className="text-sm font-medium text-foreground">{t.profile.emptyListingsTitle}</p>
                <p className="text-sm leading-normal text-muted-foreground">{t.profile.emptyListingsBody}</p>
                <Link href="/post" className={buttonVariants()}>
                  {t.profile.postFirstItem}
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
              <h2>{t.profile.myBids}</h2>
              <p className="text-xs font-medium text-muted-foreground">{t.profile.bidsSubtitle}</p>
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
                          className="line-clamp-2 break-words text-sm font-semibold leading-tight text-foreground hover:underline sm:text-base"
                        >
                          {entry.title}
                        </Link>
                        <p className="text-xs font-medium text-muted-foreground tabular-nums">
                          {t.profile.yourBid}:{" "}
                          <span className="font-semibold text-foreground">{baht(entry.yourBid)}</span>
                          {entry.currentPrice > entry.yourBid && (
                            <> · {t.profile.topBid}: <span className="font-semibold text-foreground">{baht(entry.currentPrice)}</span></>
                          )}
                        </p>
                      </div>
                    </div>
                    <Badge className="shrink-0">{t.bidStatuses[entry.status]}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-3 rounded-md bg-muted/60 p-6 text-center">
                <p className="text-sm font-medium text-foreground">{t.profile.emptyBidsTitle}</p>
                <p className="text-xs font-medium text-muted-foreground">{t.profile.emptyBidsBody}</p>
                <Link href="/" className={buttonVariants({ variant: "secondary" })}>
                  {t.profile.browseLiveAuctions}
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
              <h2>{t.profile.myWinsTitle}</h2>
              <p className="text-xs font-medium text-muted-foreground">{t.profile.winsSubtitle}</p>
            </div>

            {wins.length ? (
              <ul className="divide-y divide-border">
                {wins.map(item => {
                  const pickupLabel = item.dropOffPoint ? t.profile.dropOffSet : t.profile.arrangePickup;
                  return (
                    <li key={item.id} className="space-y-2.5 py-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <ItemThumb photoUrl={item.photoUrl} title={item.title} />
                          <div className="min-w-0 space-y-0.5">
                            <Link
                              href={`/items/${item.id}`}
                              className="line-clamp-2 break-words text-sm font-semibold leading-tight text-foreground hover:underline sm:text-base"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs font-medium text-muted-foreground tabular-nums">
                              {t.saleTypes[item.saleType]} ·{" "}
                              <span className="font-semibold text-foreground">
                                {item.finalPrice > 0 ? baht(item.finalPrice) : t.feed.free}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Badge className="shrink-0">{pickupLabel}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-muted/70 px-3 py-2 text-xs font-medium text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          {item.sellerName}: <strong className="text-foreground">{item.sellerLineId || t.profile.lineNotSet}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
                          {item.dropOffPoint
                            ? `${t.campuses[item.campus]} · ${item.dropOffPoint}`
                            : `${t.campuses[item.campus]} · ${t.profile.chooseDropOffInListing}`}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="space-y-3 rounded-md bg-muted/60 p-6 text-center">
                <p className="text-sm font-medium text-foreground">{t.profile.emptyWinsTitle}</p>
                <p className="text-xs font-medium text-muted-foreground">{t.profile.emptyWinsBody}</p>
                <Link href="/" className={buttonVariants({ variant: "secondary" })}>
                  {t.profile.exploreMarketplace}
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
