"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellRing, MessageCircle, X } from "lucide-react";
import type { InboxThread } from "@/app/api/messages/inbox/route";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { ListingPhoto } from "@/components/listing-photo";

const LAST_SEEN_KEY = "kbu_chat_last_seen";
const TOASTED_KEY = "kbu_chat_toasted";
const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Bangkok",
});

function readLastSeen(): number {
  try {
    const raw = window.localStorage.getItem(LAST_SEEN_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastSeen(ts: number) {
  try {
    window.localStorage.setItem(LAST_SEEN_KEY, String(ts));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

function readToasted(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(TOASTED_KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw);
    return new Set(Array.isArray(list) ? list.filter((v): v is string => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

function rememberToasted(id: string) {
  try {
    const set = readToasted();
    set.add(id);
    window.sessionStorage.setItem(TOASTED_KEY, JSON.stringify([...set].slice(-60)));
  } catch {
    // Ignore storage errors.
  }
}

export function ChatNotifier() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [threads, setThreads] = useState<InboxThread[]>([]);
  const [open, setOpen] = useState(false);
  const [lastSeenAt, setLastSeenAt] = useState<number>(0);
  const [toast, setToast] = useState<InboxThread | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeChatRef = useRef<{ itemId: string; open: boolean } | null>(null);
  const initializedRef = useRef(false);
  const knownIdsRef = useRef<Set<string>>(new Set());

  const markSeenNow = useCallback((at = Date.now()) => {
    setLastSeenAt(prev => {
      const next = Math.max(prev, at);
      writeLastSeen(next);
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    try {
      const response = await fetch("/api/messages/inbox", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { threads: InboxThread[]; serverTime: number };
      const list = Array.isArray(data.threads) ? data.threads : [];
      setThreads(list);

      const seenTs = readLastSeen();
      const toasted = readToasted();
      let candidate: InboxThread | null = null;

      for (const th of list) {
        const msgTime = Date.parse(th.lastCreatedAt);
        const isNewSinceInit = initializedRef.current && !knownIdsRef.current.has(th.lastMessageId);
        const isRecentUnreadOnLoad =
          !initializedRef.current &&
          msgTime > seenTs &&
          Date.now() - msgTime <= 5 * 60 * 1000;

        const viewingOpenHere =
          activeChatRef.current?.open && activeChatRef.current.itemId === th.itemId;

        if (
          th.fromOther &&
          !viewingOpenHere &&
          !toasted.has(th.lastMessageId) &&
          (isNewSinceInit || isRecentUnreadOnLoad)
        ) {
          if (!candidate || Date.parse(th.lastCreatedAt) > Date.parse(candidate.lastCreatedAt)) {
            candidate = th;
          }
        }
      }

      knownIdsRef.current = new Set(list.map(th => th.lastMessageId));
      initializedRef.current = true;

      if (candidate) {
        rememberToasted(candidate.lastMessageId);
        setToast(candidate);
      }
    } catch {
      // Transient polling errors retry on next tick.
    }
  }, []);

  useEffect(() => {
    setLastSeenAt(readLastSeen());
    void poll();
    const interval = window.setInterval(() => {
      if (!document.hidden) void poll();
    }, 4000);
    const onVisible = () => {
      if (!document.hidden) void poll();
    };
    const onChatActive = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; open: boolean }>).detail;
      activeChatRef.current = detail ?? null;
      if (detail?.open) {
        markSeenNow();
        setToast(current => (current?.itemId === detail.itemId ? null : current));
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("kbu-chat-active", onChatActive);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("kbu-chat-active", onChatActive);
    };
  }, [poll, markSeenNow]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 8500);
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

  const unreadCount = threads.filter(
    th => th.fromOther && Date.parse(th.lastCreatedAt) > lastSeenAt,
  ).length;

  function openThread(th: InboxThread) {
    markSeenNow();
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
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen(prev => {
            const next = !prev;
            if (next) {
              markSeenNow();
              void poll();
            }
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
                const unread = th.fromOther && Date.parse(th.lastCreatedAt) > lastSeenAt;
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
          role="status"
          aria-live="polite"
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
