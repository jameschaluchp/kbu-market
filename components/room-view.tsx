"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Condition } from "@prisma/client";
import { BadgeCheck, Bell, Clock, Gavel, Gift, MapPin, MessageCircle, Pencil, Send, ShoppingCart, Trash2, X, Zap } from "lucide-react";
import { CategoryIcon, ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { DemoBanner } from "@/components/demo-banner";
import { useLanguage } from "@/components/language-provider";
import { WatchlistButton } from "@/components/watchlist-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { baht, conditions, dropOffPoints, LATE_BID_EXTENSION_SECONDS } from "@/lib/catalog";
import { facultyLabel } from "@/lib/faculties";
import type { Offer } from "@/lib/market";
import type { Room } from "@/lib/room";
import { remaining, useTime } from "./countdown";
import { ItemGallery } from "./item-gallery";

const date = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Bangkok" });
const chatTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" });

export function RoomView({
  initialRoom,
  sharing,
  demoLogin = true,
  initialEdit = false,
  initialChatOpen = false,
  initialBuyerId,
}: {
  initialRoom: Room;
  sharing?: ReactNode;
  demoLogin?: boolean;
  initialEdit?: boolean;
  initialChatOpen?: boolean;
  initialBuyerId?: string;
}) {
  const [room, setRoom] = useState(initialRoom);
  const { locale, t } = useLanguage();
  const [outbid, setOutbid] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [editing, setEditing] = useState(initialEdit && initialRoom.owner && initialRoom.status === "LIVE");
  const [editTitle, setEditTitle] = useState(initialRoom.title);
  const [editPrice, setEditPrice] = useState(String(initialRoom.price));
  const [editCondition, setEditCondition] = useState<Condition>(initialRoom.condition);
  const [editDescription, setEditDescription] = useState(initialRoom.description);
  const [removing, setRemoving] = useState(false);
  const [pickupPoint, setPickupPoint] = useState(initialRoom.dropOffPoint ?? "");
  const [pickupTime, setPickupTime] = useState(initialRoom.dropOffTime ?? "");
  const [chatOpen, setChatOpen] = useState(initialChatOpen);
  const [selectedBuyerId, setSelectedBuyerId] = useState<string | null>(() => {
    if (initialBuyerId && initialRoom.chatThreads.some(th => th.buyerId === initialBuyerId)) {
      return initialBuyerId;
    }
    return initialRoom.chatThreads[0]?.buyerId ?? null;
  });
  const initialTotalMessages = initialRoom.chatThreads.reduce((sum, th) => sum + th.messages.length, 0);
  const [seenMessages, setSeenMessages] = useState(initialTotalMessages);
  const [chatDraft, setChatDraft] = useState("");
  const [chatPending, setChatPending] = useState(false);
  const [chatError, setChatError] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const activeThread =
    room.chatThreads.find(th => th.buyerId === selectedBuyerId) ??
    room.chatThreads[0] ??
    null;
  const totalMessages = room.chatThreads.reduce((sum, th) => sum + th.messages.length, 0);
  const canChat = room.owner || room.chatThreads.length > 0 || (!room.signedIn && room.status === "LIVE");
  const unreadCount = chatOpen ? 0 : Math.max(0, totalMessages - seenMessages);
  const waitingBuyerThreads = room.owner
    ? room.chatThreads.filter(th => {
        const last = th.messages.at(-1);
        return !!last && !last.yours;
      }).length
    : 0;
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
      const prevMsgCount = previous.chatThreads.reduce((sum, th) => sum + th.messages.length, 0);
      const nextMsgCount = next.chatThreads.reduce((sum, th) => sum + th.messages.length, 0);
      if (nextMsgCount > prevMsgCount) {
        window.dispatchEvent(new Event("kbu-chat-poll"));
      }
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
    const shouldStream = room.status === "LIVE" || room.owner || !!room.partner;
    const stream = useStream && shouldStream ? new EventSource(endpoint + "/events") : null;
    stream?.addEventListener("listing", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", becameVisible);
      stream?.close();
    };
  }, [endpoint, refresh, room.owner, room.partner, room.status]);

  useEffect(() => {
    if (room.dropOffPoint) setPickupPoint(room.dropOffPoint);
    if (room.dropOffTime !== null) setPickupTime(room.dropOffTime);
  }, [room.dropOffPoint, room.dropOffTime]);

  useEffect(() => {
    if (room.chatThreads.length && !room.chatThreads.some(th => th.buyerId === selectedBuyerId)) {
      setSelectedBuyerId(room.chatThreads[0].buyerId);
    }
  }, [room.chatThreads, selectedBuyerId]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("kbu-chat-active", {
        detail: { itemId: id, buyerId: activeThread?.buyerId ?? null, open: chatOpen },
      }),
    );
    return () => {
      window.dispatchEvent(new CustomEvent("kbu-chat-active", { detail: null }));
    };
  }, [id, chatOpen, activeThread?.buyerId]);

  useEffect(() => {
    const onOpenRequest = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; buyerId?: string }>).detail;
      if (!detail || detail.itemId !== id) return;
      if (detail.buyerId) setSelectedBuyerId(detail.buyerId);
      setChatOpen(true);
      void refresh();
    };
    window.addEventListener("kbu-chat-open-request", onOpenRequest);
    return () => window.removeEventListener("kbu-chat-open-request", onOpenRequest);
  }, [id, refresh]);

  useEffect(() => {
    if (!chatOpen) return;
    setSeenMessages(totalMessages);
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chatOpen, totalMessages, activeThread?.buyerId]);

  useEffect(() => {
    if (!chatOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChatOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [chatOpen]);

  useEffect(() => {
    if (ended && room.status === "LIVE") void refresh();
  }, [ended, refresh, room.status]);

  useEffect(() => {
    if (!outbid) return;
    const timer = window.setTimeout(() => setOutbid(false), 8500);
    return () => window.clearTimeout(timer);
  }, [outbid]);

  async function submit(path: string, body: Offer | { point: string; time?: string }) {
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

  async function sendChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatDraft.trim();
    if (!text || chatPending || !activeThread?.canSend) return;
    setChatPending(true);
    setChatError("");
    try {
      const response = await fetch(endpoint + "/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text, buyerId: activeThread.buyerId }),
      });
      const result = await response.json();
      if (!response.ok) {
        setChatError(result.error ?? "Could not send message.");
        return;
      }
      setChatDraft("");
      await refresh();
    } catch {
      setChatError("Connection interrupted. Try sending again.");
    } finally {
      setChatPending(false);
    }
  }

  function bid(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(new FormData(event.currentTarget).get("amount"));
    void submit("/offer", { kind: "bid", amount });
  }

  function startEditing() {
    setEditTitle(room.title);
    setEditPrice(String(room.price));
    setEditCondition(room.condition);
    setEditDescription(room.description);
    setNotice(undefined);
    setEditing(true);
  }

  async function saveListingEdits(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNotice(undefined);
    const canEditPrice = room.saleType === "BUY_NOW" || (auction && room.bidCount === 0);
    try {
      const payload: Record<string, unknown> = {
        title: editTitle,
        description: editDescription,
        condition: editCondition,
      };
      if (canEditPrice) payload.price = Number(editPrice);
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setNotice({ text: result.error ?? "Could not save changes.", error: true });
        return;
      }
      setEditing(false);
      setNotice({ text: result.message ?? "Listing updated." });
      await refresh();
      router.refresh();
    } catch {
      setNotice({ text: "Connection interrupted. Try saving again.", error: true });
    } finally {
      setPending(false);
    }
  }

  async function handleRemoveListing() {
    const promptText = room.bidCount > 0
      ? t.room.confirmRemoveWithBids(room.title, room.bidCount)
      : t.room.confirmRemove(room.title);
    if (!window.confirm(promptText)) return;
    setRemoving(true);
    setNotice(undefined);
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setNotice({ text: result.error ?? "Could not remove listing.", error: true });
        setRemoving(false);
        return;
      }
      router.push("/profile");
      router.refresh();
    } catch {
      setNotice({ text: "Connection interrupted. Try removing again.", error: true });
      setRemoving(false);
    }
  }

  const canEditPrice = room.saleType === "BUY_NOW" || (auction && room.bidCount === 0);

  const sellerFacultyText = facultyLabel(room.seller.faculty, locale);
  const specs = [
    [t.room.conditionLabel, t.conditions[room.condition]],
    [t.room.categoryLabel, t.categories[room.category]],
    [t.room.saleTypeLabel, t.saleTypes[room.saleType]],
    [t.room.campusLabel, t.campuses[room.campus]],
    [t.room.sellerFaculty, sellerFacultyText],
  ];

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
      <Link href="/" className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">{t.room.browseListings}</Link>
      <div className="flex flex-wrap items-center gap-2">
        <WatchlistButton itemId={room.id} title={room.title} showLabel />
        {sharing}
      </div>
    </div>

    {room.isDemo && <DemoBanner locale={locale} />}

    <div className="grid items-start gap-x-7 gap-y-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="row-start-2 min-w-0 md:col-start-1 md:row-start-1">
        <ItemGallery url={room.photoUrl} category={room.category} title={room.title} />
      </div>
      <div className="contents md:col-start-2 md:row-start-1 md:grid md:gap-3">
        <section className="row-start-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <SaleTypeIcon saleType={room.saleType} size={16} />
              {t.saleTypes[room.saleType]}
            </span>
            <span className="inline-flex items-center gap-1">
              · <CategoryIcon category={room.category} size={16} className="text-muted-foreground" /> {t.categories[room.category]}
            </span>
          </div>
          <h1 className="break-words">{room.title}</h1>
          <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
            <span>{t.room.conditionLabel}: <strong className="font-medium text-foreground">{t.conditions[room.condition]}</strong></span>
          </p>
        </section>
        <section className="row-start-4 space-y-1 border-t border-border pt-3 md:row-start-2">
          <p className="text-xs text-muted-foreground">{t.room.seller}</p>
          <div className="flex flex-wrap items-center gap-2">
            <p className="break-words text-sm font-semibold">{room.seller.name}</p>
            {room.seller.role === "PROFESSOR" && <Badge>{t.roles.PROFESSOR}</Badge>}
            {room.seller.verified && <Badge className="bg-primary/10 text-primary"><BadgeCheck size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> {t.room.kbuVerified}</Badge>}
          </div>
          <p className="inline-flex flex-wrap items-center gap-1 break-words text-sm text-muted-foreground">
            <MapPin size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
            {t.campuses[room.campus]} · {sellerFacultyText}
          </p>
          {room.signedIn && room.seller.lineId && (
            <p className="text-xs text-muted-foreground">
              {t.room.lineId}: <strong className="break-all font-semibold text-foreground">{room.seller.lineId}</strong>
            </p>
          )}
        </section>
        <section aria-label="Price and offers" className="row-start-3 space-y-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
            <div>
              <p className="text-sm text-muted-foreground">{room.status === "SOLD" ? t.room.finalPrice : auction ? room.bidCount ? t.room.currentBid : t.room.startingBid : t.room.price}</p>
              <p className="mt-0.5 text-3xl leading-tight font-bold tabular-nums">
                {room.price === 0 ? t.feed.free : baht(room.price)}
              </p>
            </div>
            {auction && <div className="text-right text-sm text-muted-foreground">
              <a href="#bid-activity" className="inline-flex items-center gap-1 underline underline-offset-2">
                <Gavel size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
                {t.feed.bidCount(room.bidCount)}
              </a>
              {room.endsAt && <p className="mt-1 inline-flex items-center justify-end gap-1 font-semibold text-foreground tabular-nums">
                <Clock size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                {room.status === "LIVE" && !ended ? `${remaining(room.endsAt, now)} ${t.feed.left}` : t.feed.ended}
              </p>}
            </div>}
          </div>
          {room.status === "LIVE" && room.leading && <p className="text-sm font-semibold">{t.room.highestBidder}</p>}
          {room.status === "LIVE" && !room.owner && <div className="space-y-2 border-t border-border pt-3">
            {ended ? <p role="status" className="text-sm">{t.room.closingAuction}</p>
              : !room.signedIn ? <div className="space-y-2">
                {demoLogin && (
                  <form method="post" action="/api/session">
                    <input type="hidden" name="guestJudge" value="1" />
                    <input type="hidden" name="returnTo" value={href} />
                    <Button type="submit" className="w-full">
                      <BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden />
                      {t.room.joinGuestJudge}
                    </Button>
                  </form>
                )}
                <Link
                  className={buttonVariants({ variant: demoLogin ? "outline" : "default", className: "w-full" })}
                  href={"/signup?returnTo=" + encodeURIComponent(href)}
                >
                  {auction ? t.room.signInToBid : room.saleType === "BUY_NOW" ? t.room.signInToBuy : t.room.signInToReserve}
                </Link>
              </div>
              : auction ? <>
                <form onSubmit={bid} className="flex items-end gap-2">
                  <label className="min-w-0 flex-1">{t.room.bidAmountLabel}
                    <input name="amount" type="number" inputMode="numeric" min={room.minimum} max={1_000_000} required placeholder={`฿${room.minimum}`} />
                  </label>
                  <Button type="submit" disabled={pending} className="shrink-0">
                    {room.saleType === "FLASH_AUCTION" ? <Zap size={16} strokeWidth={ICON_STROKE} aria-hidden /> : <Gavel size={16} strokeWidth={ICON_STROKE} aria-hidden />}
                    {t.room.placeBid}
                  </Button>
                </form>
                {room.saleType === "FLASH_AUCTION" && <div className="flex flex-wrap gap-2">
                  <Button variant="soft" disabled={pending} onClick={() => submit("/offer", { kind: "quick", increment: 5 })} className="rounded-full px-4">+฿5</Button>
                  <Button variant="soft" disabled={pending} onClick={() => submit("/offer", { kind: "quick", increment: 10 })} className="rounded-full px-4">+฿10</Button>
                </div>}
              </> : <Button className="w-full" disabled={pending} onClick={() => submit("/offer", { kind: room.saleType === "BUY_NOW" ? "buy" : "reserve" })}>
                {room.saleType === "BUY_NOW" ? (
                  <><ShoppingCart size={16} strokeWidth={ICON_STROKE} aria-hidden /> {t.room.buyItNow}</>
                ) : (
                  <><Gift size={16} strokeWidth={ICON_STROKE} aria-hidden /> {t.room.reserveFree}</>
                )}
              </Button>}
            {notice && (
              <div className="space-y-1">
                <Notice {...notice} />
                {notice.error && notice.text.includes("KBU Coins") && (
                  <Link href="/profile#wallet" className="inline-flex text-xs font-semibold text-primary hover:underline">
                    {t.wallet.topUpLink}
                  </Link>
                )}
              </div>
            )}
          </div>}
          {room.status === "LIVE" && !ended && auction && <p className="text-xs text-muted-foreground">{t.room.lateBidNote(LATE_BID_EXTENSION_SECONDS)}</p>}
          {room.status === "LIVE" && room.owner && (
            <div className="space-y-3 border-t border-border pt-3">
              <p className="text-xs font-medium text-muted-foreground">{t.room.yourListing}</p>
              {editing ? (
                <form onSubmit={saveListingEdits} className="space-y-3">
                  <label>
                    {t.post.itemTitle}
                    <input
                      value={editTitle}
                      onChange={event => setEditTitle(event.target.value)}
                      maxLength={90}
                      required
                    />
                  </label>
                  {room.saleType !== "PASS_IT_ON" && (
                    <div className="space-y-1">
                      <label>
                        {t.room.editPriceLabel}
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={1_000_000}
                          step={1}
                          value={editPrice}
                          onChange={event => setEditPrice(event.target.value)}
                          disabled={!canEditPrice}
                          required={canEditPrice}
                        />
                      </label>
                      {!canEditPrice && (
                        <p className="text-xs text-muted-foreground">{t.room.priceLockedNote}</p>
                      )}
                    </div>
                  )}
                  <label>
                    {t.post.condition}
                    <select
                      value={editCondition}
                      onChange={event => setEditCondition(event.target.value as Condition)}
                    >
                      {(Object.keys(conditions) as Condition[]).map(key => (
                        <option key={key} value={key}>{t.conditions[key]}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t.post.description}
                    <textarea
                      value={editDescription}
                      onChange={event => setEditDescription(event.target.value)}
                      rows={3}
                      maxLength={1600}
                      required
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="submit" disabled={pending}>
                      {pending ? t.room.savingChanges : t.room.saveChanges}
                    </Button>
                    <Button type="button" variant="ghost" disabled={pending} onClick={() => setEditing(false)}>
                      {t.room.cancel}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="soft" onClick={() => setChatOpen(true)} className="rounded-full px-3.5 text-xs">
                    <MessageCircle size={15} strokeWidth={ICON_STROKE} aria-hidden />
                    {t.room.buyerChatsButton(totalMessages)}
                    {waitingBuyerThreads > 0 && (
                      <span aria-hidden className="size-2 rounded-full bg-primary" />
                    )}
                  </Button>
                  <Button type="button" variant="ghost" onClick={startEditing} className="rounded-full px-3 text-xs">
                    <Pencil size={15} strokeWidth={ICON_STROKE} aria-hidden />
                    {t.room.editListing}
                  </Button>
                  <Button
                    type="button"
                    variant="dangerGhost"
                    disabled={removing}
                    onClick={handleRemoveListing}
                    className="rounded-full px-3 text-xs"
                  >
                    <Trash2 size={15} strokeWidth={ICON_STROKE} aria-hidden />
                    {removing ? t.room.removingListing : t.room.removeListing}
                  </Button>
                </div>
              )}
              {notice && (
              <div className="space-y-1">
                <Notice {...notice} />
                {notice.error && notice.text.includes("KBU Coins") && (
                  <Link href="/profile#wallet" className="inline-flex text-xs font-semibold text-primary hover:underline">
                    {t.wallet.topUpLink}
                  </Link>
                )}
              </div>
            )}
            </div>
          )}
        </section>
      </div>
    </div>

    {room.status !== "LIVE" && <section className="panel space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>
          {room.winner ? (room.status === "RESERVED" ? t.room.youReserved : auction ? t.room.youWon : t.room.purchaseComplete)
            : room.status === "RESERVED" ? t.room.itemReserved : room.status === "SOLD" ? (auction ? t.room.auctionWon : t.room.itemSold) : t.room.listingClosed}
        </h2>
        {room.owner && room.status === "ENDED" && (
          <div className="flex flex-wrap items-center gap-2">
            {totalMessages > 0 && (
              <Button type="button" variant="soft" onClick={() => setChatOpen(true)} className="min-h-9 rounded-full px-3.5 text-xs">
                <MessageCircle size={15} strokeWidth={ICON_STROKE} aria-hidden />
                {t.room.buyerChatsButton(totalMessages)}
              </Button>
            )}
            <Button
              type="button"
              variant="dangerGhost"
              disabled={removing}
              onClick={handleRemoveListing}
              className="min-h-9 rounded-full px-3 text-xs"
            >
              <Trash2 size={15} strokeWidth={ICON_STROKE} aria-hidden />
              {removing ? t.room.removingListing : t.room.removeListing}
            </Button>
          </div>
        )}
      </div>
      {room.winnerName ? <p className="text-sm text-muted-foreground">
        {room.status === "RESERVED" ? t.room.winnerReserved(room.winnerName) : auction ? t.room.winnerWon(room.winnerName) : t.room.winnerBought(room.winnerName)}
      </p>
        : <p className="text-sm text-muted-foreground">{t.room.noWinningBid}</p>}
      {room.partner && <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div className="rounded-md border border-border bg-muted p-3">
            <p className="text-xs text-muted-foreground">{t.room.partnerLineId(room.partner.name)}</p>
            <p className="break-all font-semibold">{room.partner.lineId || t.room.lineIdNotProvided}</p>
          </div>

          {room.dropOffPoint && (
            <div className="rounded-md border border-primary/25 bg-primary/5 p-3 text-sm">
              <p className="text-xs font-semibold text-primary">{t.room.agreedMeetup}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium text-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                  {t.campuses[room.campus]} · {room.dropOffPoint}
                </span>
                {room.dropOffTime && (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Clock size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                    {room.dropOffTime}
                  </span>
                )}
              </p>
            </div>
          )}

          <Button type="button" variant="soft" onClick={() => setChatOpen(true)} className="w-full rounded-full sm:w-auto">
            <MessageCircle size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            {t.room.tradeChatTitle}
            {totalMessages > 0 && <span className="text-xs">({totalMessages})</span>}
          </Button>
        </div>

        <form
          className="space-y-3"
          onSubmit={event => {
            event.preventDefault();
            void submit("/drop-off", { point: pickupPoint, time: pickupTime });
          }}
        >
          <label>
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
              {t.room.dropOffAt(t.campuses[room.campus])}
            </span>
            <select
              name="point"
              value={pickupPoint}
              onChange={event => setPickupPoint(event.target.value)}
              required
            >
              <option value="" disabled>{t.room.chooseDropOff}</option>
              {dropOffPoints[room.campus].map(point => <option key={point} value={point}>{point}</option>)}
            </select>
          </label>

          <div className="space-y-1.5">
            <label>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                {t.room.dropOffTimeLabel}
              </span>
              <input
                name="time"
                value={pickupTime}
                onChange={event => setPickupTime(event.target.value)}
                maxLength={60}
                placeholder={t.room.dropOffTimePlaceholder}
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {t.room.timePresets.map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPickupTime(preset)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    pickupTime === preset
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground hover:bg-border/70 hover:text-foreground"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" variant="secondary" disabled={pending}>{t.room.saveDropOff}</Button>
          {notice && <Notice {...notice} />}
        </form>
      </div>}
    </section>}

    <div className="grid items-start gap-6 border-t border-border pt-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="min-w-0 space-y-2">
        <h2>{t.room.description}</h2>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">{room.description}</p>
      </section>
      <section className="min-w-0 space-y-2">
        <h2>{t.room.itemSpecifics}</h2>
        <table className="w-full text-left text-sm">
          <tbody className="divide-y divide-border">
            {specs.map(([label, value]) => <tr key={label}>
              <th scope="row" className="w-2/5 py-2.5 pr-3 font-normal text-muted-foreground">{label}</th>
              <td className="break-words py-2.5 font-medium">{value}</td>
            </tr>)}
          </tbody>
        </table>
      </section>
    </div>

    {auction && <section id="bid-activity" className="space-y-2 border-t border-border pt-6">
      <h2>{t.room.bidActivity}</h2>
      {room.bids.length ? <ol className="max-h-72 divide-y divide-border overflow-auto">
        {room.bids.map((entry, index) => <li key={entry.id} className="flex items-center justify-between gap-2 py-2 text-sm">
          <div className="min-w-0">
            <p className="break-words font-medium">{entry.name}{entry.yours ? t.room.youSuffix : ""}</p>
            <p className="text-xs text-muted-foreground">{date.format(new Date(entry.createdAt))}{index === 0 ? t.room.highestBidTag : ""}</p>
          </div>
          <span className="shrink-0 font-semibold tabular-nums">{baht(entry.amount)}</span>
        </li>)}
      </ol> : <p className="text-sm text-muted-foreground">{t.room.noBidsYet}</p>}
    </section>}

    {outbid && <div role="alert" className="panel fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-center gap-3 border-l-4 border-l-primary p-3 shadow-sm">
      <Bell size={18} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-primary" />
      <div className="min-w-0 flex-1 text-sm"><strong>{t.room.outbidTitle}</strong><p>{t.room.outbidBody(baht(room.price))}</p></div>
      <button className="grid size-10 place-items-center rounded-md hover:bg-muted" aria-label="Dismiss notification" onClick={() => setOutbid(false)}><X size={18} strokeWidth={ICON_STROKE} aria-hidden /></button>
    </div>}

    {canChat && (
      <>
        {chatOpen && (
          <section
            role="dialog"
            aria-label={room.owner ? t.room.buyerChatsTitle : room.status === "LIVE" ? t.room.chatWithSeller : t.room.tradeChatTitle}
            className="panel fixed right-4 bottom-32 z-40 flex w-[min(calc(100vw-2rem),360px)] flex-col overflow-hidden shadow-xl md:bottom-22"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-3.5 py-2.5">
              <div className="min-w-0">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                  <MessageCircle size={16} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-primary" />
                  <span className="truncate">
                    {room.owner ? t.room.buyerChatsTitle : room.status === "LIVE" ? t.room.chatWithSeller : t.room.tradeChatTitle}
                  </span>
                </h2>
                <p className="truncate text-[11px] text-muted-foreground">
                  {room.owner
                    ? (activeThread ? `${activeThread.buyerName} · ${t.room.tradeChatPrivate}` : t.room.tradeChatPrivate)
                    : `${room.seller.name} · ${t.room.chatLiveHint}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
                className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X size={17} strokeWidth={ICON_STROKE} aria-hidden />
              </button>
            </div>

            {room.owner && room.chatThreads.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto border-b border-border bg-muted/40 px-3 py-2 [scrollbar-width:none]">
                {room.chatThreads.map(thread => {
                  const selected = thread.buyerId === activeThread?.buyerId;
                  return (
                    <button
                      key={thread.buyerId}
                      type="button"
                      onClick={() => setSelectedBuyerId(thread.buyerId)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "bg-primary text-white"
                          : "bg-card text-foreground hover:bg-muted"
                      }`}
                    >
                      <span className="max-w-28 truncate">{thread.buyerName}</span>
                      {thread.isWinner && (
                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${selected ? "bg-white/20 text-white" : "bg-primary/10 text-primary"}`}>
                          {t.room.winnerTag}
                        </span>
                      )}
                      {thread.messages.length > 0 && (
                        <span className={`text-[10px] tabular-nums ${selected ? "text-white/85" : "text-muted-foreground"}`}>
                          ({thread.messages.length})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="max-h-72 min-h-44 space-y-2 overflow-y-auto bg-background p-3">
              {!activeThread ? (
                <p className="py-10 text-center text-xs text-muted-foreground">
                  {room.owner ? t.room.noBuyerChatsYet : t.room.tradeChatEmpty}
                </p>
              ) : activeThread.messages.length ? (
                activeThread.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.yours ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words ${
                        msg.yours
                          ? "bg-primary/12 text-foreground"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.body}</p>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <span>{msg.yours ? `${msg.senderName}${t.room.youSuffix}` : msg.senderName}</span>
                      {msg.isSeller && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">{t.room.seller}</span>}
                      <span>· {chatTime.format(new Date(msg.createdAt))}</span>
                    </p>
                  </div>
                ))
              ) : (
                <p className="py-10 text-center text-xs text-muted-foreground">{t.room.tradeChatEmpty}</p>
              )}
              <div ref={chatEndRef} />
            </div>

            {!room.signedIn ? (
              <div className="border-t border-border bg-card p-3">
                <Link href={"/signup?returnTo=" + encodeURIComponent(href)} className={buttonVariants({ className: "w-full" })}>
                  <MessageCircle size={16} strokeWidth={ICON_STROKE} aria-hidden />
                  {t.room.signInToChat}
                </Link>
              </div>
            ) : activeThread?.canSend ? (
              <div className="border-t border-border bg-card p-2.5">
                <form onSubmit={sendChat} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={event => setChatDraft(event.target.value)}
                    maxLength={500}
                    placeholder={t.room.tradeChatPlaceholder}
                    aria-label={t.room.tradeChatPlaceholder}
                    className="min-h-10 min-w-0 flex-1 text-sm"
                  />
                  <Button type="submit" disabled={chatPending || !chatDraft.trim()} className="min-h-10 shrink-0 px-3" aria-label={t.room.sendMessage}>
                    <Send size={16} strokeWidth={ICON_STROKE} aria-hidden />
                  </Button>
                </form>
                {chatError && <p role="alert" className="mt-1.5 text-xs text-destructive">{chatError}</p>}
              </div>
            ) : activeThread ? (
              <p className="border-t border-border bg-muted/40 px-3.5 py-2.5 text-center text-xs text-muted-foreground">
                {t.room.chatHistoryOnly}
              </p>
            ) : null}
          </section>
        )}

        <button
          type="button"
          onClick={() => setChatOpen(open => !open)}
          aria-expanded={chatOpen}
          aria-label={room.owner ? t.room.buyerChatsTitle : room.status === "LIVE" ? t.room.chatWithSeller : t.room.tradeChatTitle}
          className="fixed right-4 bottom-18 z-40 inline-flex size-13 items-center justify-center rounded-full bg-primary text-white shadow-lg transition-transform hover:bg-primary-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:bottom-6"
        >
          {chatOpen ? (
            <X size={20} strokeWidth={ICON_STROKE} aria-hidden />
          ) : (
            <MessageCircle size={20} strokeWidth={ICON_STROKE} aria-hidden />
          )}
          {!chatOpen && (unreadCount > 0 || totalMessages > 0) && (
            <span
              className={`absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold tabular-nums shadow-xs ${
                unreadCount > 0 || waitingBuyerThreads > 0
                  ? "bg-foreground text-white ring-2 ring-card"
                  : "border border-border bg-card text-foreground"
              }`}
            >
              {unreadCount > 0 ? unreadCount : totalMessages}
            </span>
          )}
        </button>
      </>
    )}
  </div>;
}

function Notice({ text, error }: { text: string; error?: boolean }) {
  return <p role={error ? "alert" : "status"} className={"text-sm " + (error ? "text-destructive" : "text-foreground")}>{text}</p>;
}
