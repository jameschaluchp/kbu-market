"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellRing, MessageCircle, X } from "lucide-react";
import type { InboxThread } from "@/app/api/messages/inbox/route";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { ListingPhoto } from "@/components/listing-photo";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Bangkok",
});

type SeenMap = Record<string, number>;

function seenKey(viewerId: string) {
  return `kbu_chat_seen_v2:${viewerId}`;
}

function toastedKey(viewerId: string) {
  return `kbu_chat_toasted_v2:${viewerId}`;
}

function readSeenMap(viewerId: string): SeenMap {
  try {
    const raw = window.localStorage.getItem(seenKey(viewerId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: SeenMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function writeSeenMap(viewerId: string, map: SeenMap) {
  try {
    window.localStorage.setItem(seenKey(viewerId), JSON.stringify(map));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

function readToasted(viewerId: string): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(toastedKey(viewerId));
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.filter((v): v is string => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

function rememberToasted(viewerId: string, id: string) {
  try {
    const set = readToasted(viewerId);
    set.add(id);
    window.sessionStorage.setItem(toastedKey(viewerId), JSON.stringify([...set].slice(-80)));
  } catch {
    // Ignore storage errors.
  }
}

function isThreadUnread(th: InboxThread, seen: SeenMap) {
  if (!th.fromOther) return false;
  const lastSeen = seen[th.key] ?? 0;
  return Date.parse(th.lastCreatedAt) > lastSeen;
}

export function ChatNotifier({ viewerId: initialViewerId }: { viewerId: string | null }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [viewerId, setViewerId] = useState<string | null>(initialViewerId);
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [open, setOpen] = useState(false);
  const [seenMap, setSeenMap] = useState<SeenMap>({});
  const [toast, setToast] = useState<InboxThread | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeChatRef = useRef<{ itemId: string; buyerId?: string | null; open: boolean } | null>(null);
  const viewerIdRef = useRef<string | null>(initialViewerId);

  const markThreadSeen = useCallback((threadKey: string, at = Date.now()) => {
    const uid = viewerIdRef.current;
    if (!uid) return;
    setSeenMap(prev => {
      const next = { ...prev, [threadKey]: Math.max(prev[threadKey] ?? 0, at) };
      writeSeenMap(uid, next);
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    try {
      const response = await fetch("/api/messages/inbox", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as {
        viewerId?: string;
        threads: InboxThread[];
        serverTime: number;
      };
      const uid = data.viewerId ?? viewerIdRef.current;
      if (!uid) return;
      if (viewerIdRef.current !== uid) {
        viewerIdRef.current = uid;
        setViewerId(uid);
      }

      const list = Array.isArray(data.threads) ? data.threads : [];
      const currentSeen = readSeenMap(uid);

      // If the user currently has this exact thread open in RoomView, keep it marked seen.
      const active = activeChatRef.current;
      let seenChanged = false;
      if (active?.open) {
        for (const th of list) {
          const matchesItem = th.itemId === active.itemId;
          const matchesBuyer = !active.buyerId || th.buyerId === active.buyerId;
          if (matchesItem && matchesBuyer) {
            const msgTs = Date.parse(th.lastCreatedAt);
            if ((currentSeen[th.key] ?? 0) < msgTs) {
              currentSeen[th.key] = Math.max(Date.now(), msgTs);
              seenChanged = true;
            }
          }
        }
        if (seenChanged) writeSeenMap(uid, currentSeen);
      }

      setSeenMap(currentSeen);
      setThreads(list);

      const toasted = readToasted(uid);
      let candidate: InboxThread | null = null;

      for (const th of list) {
        if (!isThreadUnread(th, currentSeen)) continue;
        const viewingOpenHere =
          active?.open &&
          active.itemId === th.itemId &&
          (!active.buyerId || active.buyerId === th.buyerId);
        if (viewingOpenHere || toasted.has(th.lastMessageId)) continue;
        if (!candidate || Date.parse(th.lastCreatedAt) > Date.parse(candidate.lastCreatedAt)) {
          candidate = th;
        }
      }

      if (candidate) {
        rememberToasted(uid, candidate.lastMessageId);
        setToast(candidate);
      }
    } catch {
      // Transient polling errors retry on next tick.
    }
  }, []);

  useEffect(() => {
    viewerIdRef.current = initialViewerId;
    setViewerId(initialViewerId);
    if (initialViewerId) setSeenMap(readSeenMap(initialViewerId));
    void poll();
    const interval = window.setInterval(() => {
      if (!document.hidden) void poll();
    }, 3000);
    const onVisible = () => {
      if (!document.hidden) void poll();
    };
    const onForcePoll = () => {
      void poll();
    };
    const onChatActive = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; buyerId?: string | null; open: boolean } | null>).detail;
      activeChatRef.current = detail ?? null;
      if (detail?.open && detail.buyerId) {
        markThreadSeen(`${detail.itemId}:${detail.buyerId}`);
        setToast(current =>
          current && current.itemId === detail.itemId && current.buyerId === detail.buyerId ? null : current,
        );
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("kbu-chat-active", onChatActive);
    window.addEventListener("kbu-chat-poll", onForcePoll);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("kbu-chat-active", onChatActive);
      window.removeEventListener("kbu-chat-poll", onForcePoll);
    };
  }, [initialViewerId, poll, markThreadSeen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 9000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const unreadCount = threads.filter(th => isThreadUnread(th, seenMap)).length;

  function openThread(th: InboxThread) {
    markThreadSeen(th.key, Math.max(Date.now(), Date.parse(th.lastCreatedAt)));
    setOpen(false);
    setToast(null);
    if (pathname === `/items/${th.itemId}`) {
      window.dispatchEvent(
        new CustomEvent("kbu-chat-open-request", {
          detail: { itemId: th.itemId, buyerId: th.buyerId },
        }),
      );
    }
  }

  return (
    <div ref={containerRef} className="relative" data-viewer={viewerId ?? undefined}>
      <button
        type="button"
        onClick={() => {
          setOpen(prev => {
            const next = !prev;
            if (next) void poll();
            return next;
          });
        }}
        aria-expanded={open}
        aria-label={unreadCount > 0 ? `${t.nav.messages} (${unreadCount})` : t.nav.messages}
        title={t.nav.messages}
        className="relative inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <MessageCircle
          size={17}
          strokeWidth={ICON_STROKE}
          aria-hidden
          className={unreadCount > 0 ? "text-primary" : "text-muted-foreground"}
        />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 font-bold text-white tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          role="dialog"
          aria-label={t.nav.messages}
          className="fixed inset-x-4 top-16 z-50 mx-auto max-w-sm overflow-hidden rounded-xl border border-border bg-card shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mx-0 sm:mt-2 sm:w-88"
        >
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <MessageCircle size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
              {t.nav.messages}
              {threads.length > 0 && (
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  ({threads.length})
                </span>
              )}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close messages"
              className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X size={16} strokeWidth={ICON_STROKE} aria-hidden />
            </button>
          </div>

          {threads.length ? (
            <ul className="max-h-96 divide-y divide-border overflow-y-auto">
              {threads.map(th => {
                const unread = isThreadUnread(th, seenMap);
                const href = `/items/${th.itemId}?chat=1&buyer=${encodeURIComponent(th.buyerId)}`;
                return (
                  <li key={th.key}>
                    <Link
                      href={href}
                      onClick={() => openThread(th)}
                      className={`flex items-start gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/60 ${
                        unread ? "bg-[#fff7f2]" : ""
                      }`}
                    >
                      <div className="size-10 shrink-0 overflow-hidden rounded-md bg-secondary">
                        <ListingPhoto url={th.itemPhotoUrl} alt={th.itemTitle} eager className="size-full" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {th.otherName}
                            <span className="ml-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                              {th.isSellerView ? t.nav.buyerTag : t.nav.sellerTag}
                            </span>
                          </p>
                          <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                            {timeFormatter.format(new Date(th.lastCreatedAt))}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground">{th.itemTitle}</p>
                        <p
                          className={`truncate text-xs ${
                            unread ? "font-semibold text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {th.lastMessage}
                        </p>
                      </div>
                      {unread && (
                        <span
                          aria-hidden
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-xs text-muted-foreground">
              {t.nav.inboxEmpty}
            </p>
          )}
        </section>
      )}

      {toast && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-sm items-start gap-3 rounded-xl border border-border border-l-4 border-l-primary bg-card p-3.5 shadow-lg sm:left-auto sm:right-4 sm:mx-0 sm:w-96"
        >
          <BellRing
            size={18}
            strokeWidth={ICON_STROKE}
            aria-hidden
            className="mt-0.5 shrink-0 text-primary"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-xs font-semibold text-foreground">
              {t.nav.newMessageFrom(toast.lastSenderName)}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">{toast.itemTitle}</p>
            <p className="line-clamp-2 text-xs text-foreground/90">{toast.lastMessage}</p>
            <Link
              href={`/items/${toast.itemId}?chat=1&buyer=${encodeURIComponent(toast.buyerId)}`}
              onClick={() => openThread(toast)}
              className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-primary hover:underline"
            >
              <MessageCircle size={13} strokeWidth={ICON_STROKE} aria-hidden />
              {t.nav.openChat}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss chat notification"
            className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={16} strokeWidth={ICON_STROKE} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
