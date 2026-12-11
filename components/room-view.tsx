"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, Clock3, MapPin, ShieldCheck, Trophy, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { campuses, categories, coins, conditions, dropOffPoints, LATE_BID_EXTENSION_SECONDS, saleTypes } from "@/lib/catalog";
import type { Offer } from "@/lib/market";
import type { Room } from "@/lib/room";
import { remaining, useTime } from "./countdown";
import { ListingPhoto } from "./listing-photo";

const date = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Bangkok" });

export function RoomView({ initialRoom, sharing }: { initialRoom: Room; sharing?: ReactNode }) {
  const [room, setRoom] = useState(initialRoom);
  const [outbid, setOutbid] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const router = useRouter();
  const latest = useRef(initialRoom);
  const requestNumber = useRef(0);
  const appliedRequest = useRef(0);
  const id = initialRoom.id;
  const endpoint = "/api/items/" + id;
  const now = useTime(room.serverTime);
  const auction = room.saleType === "AUCTION" || room.saleType === "FLASH_AUCTION";
  const ended = room.endsAt !== null && Date.parse(room.endsAt) <= now;
  const href = "/items/" + id;

  const refresh = useCallback(async () => {
    const request = ++requestNumber.current;
    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      if (!response.ok) return;
      const next: Room = await response.json();
      if (request < appliedRequest.current || next.serverTime < latest.current.serverTime) return;
      appliedRequest.current = request;
      const previous = latest.current;
      latest.current = next;
      if (previous.status === "LIVE" && next.status === "LIVE" && previous.leading && !next.leading && next.price > previous.price) {
        setOutbid(true);
      }
      if (previous.status === "LIVE" && next.status !== "LIVE" && (next.owner || next.winner)) router.refresh();
      setRoom(next);
    } catch {
      // The polling fallback retries transient connection errors.
    }
  }, [endpoint, router]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 2300);
    const becameVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", becameVisible);
    const useStream = !location.hostname.endsWith(".trycloudflare.com") && typeof EventSource !== "undefined";
    const stream = useStream && room.status === "LIVE" ? new EventSource(endpoint + "/events") : null;
    stream?.addEventListener("listing", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", becameVisible);
      stream?.close();
    };
  }, [endpoint, refresh, room.status]);

  useEffect(() => {
    if (ended && room.status === "LIVE") void refresh();
  }, [ended, refresh, room.status]);

  useEffect(() => {
    if (!outbid) return;
    const timer = window.setTimeout(() => setOutbid(false), 8500);
    return () => window.clearTimeout(timer);
  }, [outbid]);

  async function submit(path: string, body: Offer | { point: string }) {
    setPending(true);
    setNotice(undefined);
    try {
      const response = await fetch(endpoint + path, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.status === 401) {
        router.push("/signup?returnTo=" + encodeURIComponent(href));
        return;
      }
      setNotice({ text: result.message ?? result.error, error: !response.ok });
      await refresh();
      if (response.ok && path === "/offer") setOutbid(false);
    } catch {
      setNotice({ text: "Connection interrupted. Check the current listing state before trying again.", error: true });
    } finally {
      setPending(false);
    }
  }

  function bid(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(new FormData(event.currentTarget).get("amount"));
    void submit("/offer", { kind: "bid", amount });
  }

  return <div className="space-y-5">
    <div className="flex items-center justify-between gap-3">
      <Link href="/" className="inline-flex min-h-10 items-center gap-2 text-sm font-extrabold text-primary"><ArrowLeft size={16} aria-hidden /> Browse listings</Link>
      {sharing}
    </div>
    <div className="grid items-start gap-5 md:grid-cols-[1.1fr_1fr] lg:gap-8">
      <div className="contents md:block md:space-y-4">
        <div className="panel order-3 aspect-[1.65] overflow-hidden bg-secondary"><ListingPhoto url={room.photoUrl} eager /></div>
        <section className="panel order-4 space-y-2 p-5">
          <h2>About this item</h2>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{room.description}</p>
        </section>
      </div>
      <div className="contents md:block md:space-y-4">
        <section className="panel order-1 space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2">
            <Badge className={room.saleType === "FLASH_AUCTION" ? "bg-accent text-accent-foreground" : undefined}>{saleTypes[room.saleType]}</Badge>
            <Badge>{categories[room.category]}</Badge><Badge>{conditions[room.condition]}</Badge>
            {room.isDemo && <Badge>Demo data</Badge>}
          </div>
          <h1 className="break-words">{room.title}</h1>
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden />{campuses[room.campus]}</span>
            <span>· {room.seller.name} · {room.seller.faculty}</span>
            {room.seller.verified && <Badge><ShieldCheck size={14} aria-hidden /> KBU Verified</Badge>}
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-4 rounded-2xl bg-secondary p-4">
            <div><p className="text-xs font-bold text-secondary-foreground">{room.status === "SOLD" ? "Final price" : auction ? "Current price" : "Price"}</p>
              <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight text-primary">
                {room.price === 0 ? "Free" : <>{coins(room.price)} <span className="text-sm tracking-normal">coins</span></>}
              </p>
            </div>
            {room.endsAt && <div className="text-right">
              <p className="flex items-center justify-end gap-1 text-xs font-bold text-secondary-foreground"><Clock3 size={14} aria-hidden /> Time left</p>
              <p className="mt-2 text-2xl leading-none font-extrabold tabular-nums">{remaining(room.endsAt, now)}</p>
            </div>}
          </div>
          {room.status === "LIVE" && auction && <p className="text-xs text-muted-foreground">A bid in the final {LATE_BID_EXTENSION_SECONDS} seconds adds {LATE_BID_EXTENSION_SECONDS} seconds.</p>}
          {room.status === "LIVE" && room.leading && <Badge className="bg-accent text-accent-foreground">You’re the highest bidder</Badge>}
        </section>

        {room.status !== "LIVE" && <section className="panel order-2 space-y-4 p-5">
          <h2 className="flex items-center gap-2"><Trophy size={21} className="text-primary" aria-hidden />
            {room.winner ? (room.status === "RESERVED" ? "You reserved this item!" : auction ? "You won the auction!" : "Purchase complete")
              : room.status === "RESERVED" ? "Item reserved" : room.status === "SOLD" ? (auction ? "Auction won" : "Item sold") : "Listing closed"}
          </h2>
          {room.winnerName ? <p className="text-sm text-muted-foreground">{room.winnerName} {room.status === "RESERVED" ? "reserved" : auction ? "won" : "bought"} this item.</p>
            : <p className="text-sm text-muted-foreground">The auction closed without a winning bid.</p>}
          {room.partner && <>
            <div className="space-y-1 rounded-xl bg-secondary p-3">
              <p className="text-xs font-bold text-secondary-foreground">{room.partner.name}’s LINE ID</p>
              <p className="break-all font-extrabold">{room.partner.lineId}</p>
            </div>
            <form className="space-y-2" onSubmit={event => {
              event.preventDefault();
              void submit("/drop-off", { point: String(new FormData(event.currentTarget).get("point")) });
            }}>
              <label>Drop-off at {campuses[room.campus]}
                <select name="point" key={room.dropOffPoint} defaultValue={room.dropOffPoint ?? ""} required>
                  <option value="" disabled>Choose a public meeting point</option>
                  {dropOffPoints[room.campus].map(point => <option key={point}>{point}</option>)}
                </select>
              </label>
              <Button type="submit" variant="secondary" disabled={pending}>Save drop-off point</Button>
            </form>
            {notice && <Notice {...notice} />}
          </>}
        </section>}

        {auction && <section className="panel order-5 space-y-3 p-5">
          <div className="flex items-center justify-between gap-3"><h2>Bid activity</h2><Badge>{room.bidCount} {room.bidCount === 1 ? "bid" : "bids"}</Badge></div>
          {room.bids.length ? <ol className="max-h-72 divide-y divide-border overflow-auto">
            {room.bids.map((entry, index) => <li key={entry.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
              <span className="min-w-0">
                <strong className="break-words">{entry.name}{entry.yours ? " (you)" : ""}</strong>
                <span className="block text-xs text-muted-foreground">{date.format(new Date(entry.createdAt))}{index === 0 ? " · Highest bid" : ""}</span>
              </span>
              <span className="shrink-0 font-extrabold text-primary">{coins(entry.amount)} coins</span>
            </li>)}
          </ol> : <p className="text-sm text-muted-foreground">No bids yet.</p>}
        </section>}
      </div>
    </div>
    {room.status === "LIVE" && !room.owner && <div className="action-dock mx-auto max-w-lg space-y-2">
      {ended ? <p role="status" className="px-2 text-sm font-bold">Closing auction…</p>
        : !room.signedIn ? <Link className={buttonVariants({ className: "w-full" })} href={"/signup?returnTo=" + encodeURIComponent(href)}>Join to {auction ? "bid" : room.saleType === "BUY_NOW" ? "buy" : "reserve"}</Link>
        : auction ? <>
          <form onSubmit={bid} className="flex flex-wrap items-end gap-2">
            <label className="min-w-28 flex-1">Bid amount <span className="sr-only">in KBU Coins</span>
              <input name="amount" type="number" inputMode="numeric" min={room.minimum} max={1_000_000} required placeholder={String(room.minimum)} />
            </label>
            <Button type="submit" disabled={pending}>Place bid</Button>
          </form>
          {room.saleType === "FLASH_AUCTION" && <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" disabled={pending} onClick={() => submit("/offer", { kind: "quick", increment: 5 })}>+5 coins</Button>
            <Button variant="secondary" disabled={pending} onClick={() => submit("/offer", { kind: "quick", increment: 10 })}>+10 coins</Button>
          </div>}
        </> : <Button className="w-full" disabled={pending} onClick={() => submit("/offer", { kind: room.saleType === "BUY_NOW" ? "buy" : "reserve" })}>
          {room.saleType === "BUY_NOW" ? "Buy for " + coins(room.price) + " coins" : "Reserve for free"}
        </Button>}
      {notice && <Notice {...notice} />}
    </div>}
    {outbid && <div role="alert" className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-accent p-3 text-accent-foreground shadow-xl">
      <Bell size={19} aria-hidden /><div className="flex-1 text-sm"><strong>You’ve been outbid.</strong><p>The current bid is {coins(room.price)} coins.</p></div>
      <button className="grid size-10 place-items-center rounded-lg hover:bg-white/40" aria-label="Dismiss notification" onClick={() => setOutbid(false)}><X size={19} /></button>
    </div>}
  </div>;
}

function Notice({ text, error }: { text: string; error?: boolean }) {
  return <p role={error ? "alert" : "status"} className={"text-sm font-bold " + (error ? "text-destructive" : "text-primary")}>{text}</p>;
}
