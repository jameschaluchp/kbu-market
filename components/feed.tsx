"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock3, MapPin, Zap } from "lucide-react";
import type { Campus, SaleType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { campuses, coins, saleTypes } from "@/lib/catalog";
import { remaining, useTime } from "./countdown";
import { ListingPhoto } from "./listing-photo";

export type FeedItem = {
  id: string; title: string; campus: Campus; faculty: string; endsAt: string | null;
  saleType: SaleType; photoUrl: string; price: number; bidCount: number; isDemo: boolean; own: boolean;
};

export function Feed({ items, serverTime, signedIn }: { items: FeedItem[]; serverTime: number; signedIn: boolean }) {
  const router = useRouter();
  const now = useTime(serverTime);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") router.refresh(); };
    const timer = window.setInterval(refresh, 5000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  return <div className="grid gap-4 min-[540px]:grid-cols-2 lg:grid-cols-3">
    {items.map((item, index) => <FeedCard key={item.id} item={item} now={now} eager={index < 3} signedIn={signedIn} />)}
  </div>;
}

function FeedCard({ item, now, eager, signedIn }: { item: FeedItem; now: number; eager: boolean; signedIn: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const href = "/items/" + item.id;
  const flash = item.saleType === "FLASH_AUCTION";
  const timeLeft = item.endsAt ? Date.parse(item.endsAt) - now : null;
  const endingSoon = timeLeft !== null && timeLeft > 0 && timeLeft <= 15 * 60_000;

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

  return <article className="panel flex min-w-0 flex-col overflow-hidden">
    <Link href={href} aria-label={item.title} className="relative block aspect-[1.65] overflow-hidden bg-secondary">
      <ListingPhoto url={item.photoUrl} eager={eager} className="transition-transform duration-300 hover:scale-105" />
      <div className="absolute inset-x-3 top-3 flex flex-wrap gap-2">
        <Badge className={flash ? "bg-accent text-accent-foreground" : "bg-card text-primary"}>
          {flash && <Zap size={13} aria-hidden />}{saleTypes[item.saleType]}
        </Badge>
        {endingSoon && <Badge className="bg-destructive text-white">Ending soon</Badge>}
      </div>
    </Link>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <Link href={href} className="w-fit text-lg font-extrabold leading-tight hover:text-primary">{item.title}</Link>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden /> {campuses[item.campus]}</span>
        <span className="rounded-full bg-muted px-2 py-1">{item.faculty}</span>
        {item.isDemo && <span>Demo data</span>}
      </div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t border-border pt-3">
        <div>
          <p className="text-2xl leading-none font-extrabold text-primary">
            {item.saleType === "PASS_IT_ON" ? "Free" : <>{coins(item.price)} <span className="text-xs">coins</span></>}
          </p>
          {!!item.endsAt && <p className="mt-1 text-xs text-muted-foreground">{item.bidCount} {item.bidCount === 1 ? "bid" : "bids"}</p>}
        </div>
        {item.endsAt && <p className="flex items-center gap-1 font-extrabold tabular-nums"><Clock3 size={16} aria-hidden /> {remaining(item.endsAt, now)}</p>}
      </div>
      {flash && !item.own && timeLeft !== null && timeLeft > 0 && (signedIn
        ? <div className="grid grid-cols-2 gap-2">
          <Button disabled={pending} onClick={() => bid(5)} variant="secondary" aria-label={"Bid plus 5 on " + item.title}>+5 coins</Button>
          <Button disabled={pending} onClick={() => bid(10)} aria-label={"Bid plus 10 on " + item.title}>+10 coins</Button>
        </div>
        : <Link href={"/signup?returnTo=" + encodeURIComponent(href)} className={buttonVariants({ variant: "secondary" })}>Join to bid</Link>)}
      {notice && <p role="status" className={"text-xs font-bold " + (notice.error ? "text-destructive" : "text-primary")}>{notice.text}</p>}
    </div>
  </article>;
}
