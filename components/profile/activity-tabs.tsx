"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Gavel, MapPin, MessageCircle, Package, Pencil, Trash2, Trophy } from "lucide-react";
import type { Campus, ItemStatus, SaleType } from "@prisma/client";
import { ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { ListingPhoto } from "@/components/listing-photo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
  messageCount: number;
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
  dropOffTime: string | null;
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
  const router = useRouter();
  const { t } = useLanguage();
  const [active, setActive] = useState<TabKey>("listings");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [listError, setListError] = useState("");

  async function removeListing(item: ProfileListing) {
    const promptText = item.bidCount > 0
      ? t.room.confirmRemoveWithBids(item.title, item.bidCount)
      : t.room.confirmRemove(item.title);
    if (!window.confirm(promptText)) return;
    setRemovingId(item.id);
    setListError("");
    try {
      const response = await fetch(`/api/items/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setListError(data.error ?? "Could not remove listing.");
        return;
      }
      router.refresh();
    } catch {
      setListError("Connection interrupted. Try again.");
    } finally {
      setRemovingId(null);
    }
  }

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
    <section className="space-y-5">
      <div
        role="tablist"
        aria-label="Your marketplace activity"
        className="flex gap-5 overflow-x-auto border-b border-border [scrollbar-width:none] sm:gap-7"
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
                "inline-flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm transition-colors",
                selected
                  ? "border-primary font-semibold text-foreground"
                  : "border-transparent font-medium text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden className={selected ? "text-primary" : "text-muted-foreground"} />
              <span>{label}</span>
              <span className="text-xs text-muted-foreground tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      <div>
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
                <p className="text-xs text-muted-foreground">{t.profile.listingsSubtitle}</p>
              </div>
              <Link href="/post" className={buttonVariants({ variant: "soft", className: "rounded-full px-3.5 text-xs" })}>
                + {t.profile.postItem}
              </Link>
            </div>

            {listError && <p role="alert" className="text-xs font-medium text-destructive">{listError}</p>}

            {listings.length ? (
              <ul className="divide-y divide-border">
                {listings.map(item => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <ItemThumb photoUrl={item.photoUrl} title={item.title} />
                      <div className="min-w-0 space-y-0.5">
                        <Link
                          href={`/items/${item.id}`}
                          className="block truncate text-sm font-semibold text-foreground hover:underline"
                        >
                          {item.title}
                        </Link>
                        <p className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
                          <SaleTypeIcon saleType={item.saleType} size={16} />
                          {t.saleTypes[item.saleType]} ·{" "}
                          <span className="font-medium text-foreground tabular-nums">
                            {item.price === 0 ? t.feed.free : baht(item.price)}
                          </span>
                          {item.bidCount > 0 && ` · ${t.feed.bidCount(item.bidCount)}`}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
                          {t.campuses[item.campus]}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {item.messageCount > 0 && (
                        <Link
                          href={`/items/${item.id}?chat=1`}
                          aria-label={`${t.room.buyerChatsTitle} (${item.messageCount})`}
                          title={t.room.buyerChatsTitle}
                          className={buttonVariants({ variant: "soft", className: "min-h-7 rounded-full px-2.5 text-xs tabular-nums" })}
                        >
                          <MessageCircle size={14} strokeWidth={ICON_STROKE} aria-hidden />
                          {item.messageCount}
                        </Link>
                      )}
                      <Badge>{t.statuses[item.status]}</Badge>
                      {item.status === "LIVE" && (
                        <Link
                          href={`/items/${item.id}?edit=1`}
                          aria-label={`${t.room.editListing}: ${item.title}`}
                          title={t.room.editListing}
                          className={buttonVariants({ variant: "ghost", className: "min-h-8 rounded-full px-2 text-xs" })}
                        >
                          <Pencil size={15} strokeWidth={ICON_STROKE} aria-hidden />
                        </Link>
                      )}
                      {(item.status === "LIVE" || item.status === "ENDED") && (
                        <Button
                          type="button"
                          variant="dangerGhost"
                          disabled={removingId === item.id}
                          onClick={() => removeListing(item)}
                          aria-label={`${t.room.removeListing}: ${item.title}`}
                          title={t.room.removeListing}
                          className="min-h-8 rounded-full px-2 text-xs"
                        >
                          <Trash2 size={15} strokeWidth={ICON_STROKE} aria-hidden />
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-3 rounded-md bg-muted/60 p-6 text-center">
                <p className="text-sm font-medium text-foreground">{t.profile.emptyListingsTitle}</p>
                <p className="text-xs text-muted-foreground">{t.profile.emptyListingsBody}</p>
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
              <p className="text-xs text-muted-foreground">{t.profile.bidsSubtitle}</p>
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
                          className="block truncate text-sm font-semibold text-foreground hover:underline"
                        >
                          {entry.title}
                        </Link>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {t.profile.yourBid}:{" "}
                          <span className="font-medium text-foreground">{baht(entry.yourBid)}</span>
                          {entry.currentPrice > entry.yourBid && (
                            <> · {t.profile.topBid}: <span className="font-medium text-foreground">{baht(entry.currentPrice)}</span></>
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
                <p className="text-xs text-muted-foreground">{t.profile.emptyBidsBody}</p>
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
              <p className="text-xs text-muted-foreground">{t.profile.winsSubtitle}</p>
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
                              className="block truncate text-sm font-semibold text-foreground hover:underline"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-muted-foreground tabular-nums">
                              {t.saleTypes[item.saleType]} ·{" "}
                              <span className="font-medium text-foreground">
                                {item.finalPrice > 0 ? baht(item.finalPrice) : t.feed.free}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Badge className="shrink-0">{pickupLabel}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-muted/70 px-3 py-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          {item.sellerName}: <strong className="text-foreground">{item.sellerLineId || t.profile.lineNotSet}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
                          {item.dropOffPoint
                            ? `${t.campuses[item.campus]} · ${item.dropOffPoint}${item.dropOffTime ? ` · ${item.dropOffTime}` : ""}`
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
                <p className="text-xs text-muted-foreground">{t.profile.emptyWinsBody}</p>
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
