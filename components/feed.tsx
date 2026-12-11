"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin } from "lucide-react";
import type { Campus, Category, SaleType } from "@prisma/client";
import { ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { WatchlistButton } from "@/components/watchlist-button";
import { Button } from "@/components/ui/button";
import { baht } from "@/lib/catalog";
import { facultyLabel } from "@/lib/faculties";
import { remaining, useTime } from "./countdown";
import { ListingPhoto } from "./listing-photo";

export type FeedItem = {
  id: string; title: string; category: Category; campus: Campus; faculty: string; endsAt: string | null;
  saleType: SaleType; photoUrl: string; price: number; bidCount: number; isDemo: boolean; own: boolean;
};

export function Feed({ items, serverTime, signedIn }: { items: FeedItem[]; serverTime: number; signedIn: boolean }) {
  const router = useRouter();
  const now = useTime(serverTime);
  useEffect(() => {
    const refresh = () => { if (!document.hidden) router.refresh(); };
    const timer = window.setInterval(refresh, 5000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return <div className="grid divide-y divide-border md:grid-cols-3 md:gap-x-4 md:gap-y-6 md:divide-y-0 xl:grid-cols-4">
    {items.map((item, index) => <FeedCard key={item.id} item={item} now={now} eager={index < 4} signedIn={signedIn} />)}
  </div>;
}

function FeedCard({ item, now, eager, signedIn }: { item: FeedItem; now: number; eager: boolean; signedIn: boolean }) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const href = "/items/" + item.id;
  const flash = item.saleType === "FLASH_AUCTION";
  const timeLeft = item.endsAt ? Date.parse(item.endsAt) - now : null;
  const endingSoon = timeLeft !== null && timeLeft > 0 && timeLeft <= 15 * 60_000;
  const facultyText = facultyLabel(item.faculty, locale);
  const locationText = `${t.campuses[item.campus]} · ${facultyText}`;

  async function bid(increment: 5 | 10) {
    setPending(true);
    try {
      const response = await fetch("/api/items/" + item.id + "/offer", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "quick", increment }),
      });
      const result = await response.json();
      if (response.status === 401) {
        router.push("/signup?returnTo=" + encodeURIComponent(href));
        return;
      }
      setNotice({ text: result.message ?? result.error, error: !response.ok });
      router.refresh();
    } catch {
      setNotice({ text: "Connection interrupted. Open the listing to check your bid.", error: true });
    } finally {
      setPending(false);
    }
  }

  return <article className="grid min-w-0 grid-cols-[7rem_minmax(0,1fr)] content-start items-start gap-3 py-3 md:grid-cols-1 md:gap-2 md:py-0">
    <div className="relative aspect-square w-full overflow-hidden rounded-md border border-border bg-muted">
      <Link href={href} aria-label={"View " + item.title} tabIndex={-1} className="block size-full">
        <ListingPhoto url={item.photoUrl} category={item.category} alt={item.title} eager={eager} />
      </Link>
      <WatchlistButton itemId={item.id} title={item.title} className="absolute top-1.5 right-1.5" />
    </div>
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <SaleTypeIcon saleType={item.saleType} size={16} />
          {t.saleTypes[item.saleType]}
        </span>
        {endingSoon && <span className="border-l border-border pl-2 font-semibold text-primary">{t.feed.endingSoonBadge}</span>}
      </div>
      <Link href={href} className="line-clamp-2 break-words text-sm font-semibold leading-tight hover:underline sm:text-base">{item.title}</Link>
      <p className="text-xl leading-tight font-bold tabular-nums md:text-[1.375rem]">
        {item.saleType === "PASS_IT_ON" ? t.feed.free : baht(item.price)}
      </p>
      {item.endsAt && <p className="inline-flex flex-wrap items-center gap-x-1 text-xs font-medium text-muted-foreground">
        <Clock size={16} strokeWidth={ICON_STROKE} aria-hidden className={"shrink-0 " + (endingSoon ? "text-primary" : "text-muted-foreground")} />
        <span className="tabular-nums">{t.feed.bidCount(item.bidCount)}</span>
        <span aria-hidden>·</span>
        <span className="font-semibold tabular-nums text-foreground">{timeLeft && timeLeft > 0 ? `${remaining(item.endsAt, now)} ${t.feed.left}` : t.feed.ended}</span>
      </p>}
      <p className="flex min-w-0 items-center gap-1 text-xs font-medium text-muted-foreground" title={locationText}>
        <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-muted-foreground" />
        <span className="truncate">{locationText}</span>
      </p>
      {flash && !item.own && signedIn && timeLeft !== null && timeLeft > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Button disabled={pending} onClick={() => bid(5)} variant="outline" className="min-h-8 px-2 text-xs font-semibold tabular-nums" aria-label={"Bid plus ฿5 on " + item.title}>+฿5</Button>
          <Button disabled={pending} onClick={() => bid(10)} variant="outline" className="min-h-8 px-2 text-xs font-semibold tabular-nums" aria-label={"Bid plus ฿10 on " + item.title}>+฿10</Button>
        </div>
      )}
      {notice && <p role="status" className={"text-sm leading-normal " + (notice.error ? "font-medium text-destructive" : "text-foreground")}>{notice.text}</p>}
    </div>
  </article>;
}
