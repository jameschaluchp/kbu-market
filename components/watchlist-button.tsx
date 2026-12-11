"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Heart } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kbu_market_watchlist";
const SYNC_EVENT = "kbu:watchlist";

function readWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeWatchlist(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function WatchlistButton({
  itemId,
  title,
  showLabel = false,
  className,
}: {
  itemId: string;
  title: string;
  showLabel?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWatchlist().includes(itemId));
    sync();
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [itemId]);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const list = readWatchlist();
    const exists = list.includes(itemId);
    const next = exists ? list.filter(id => id !== itemId) : [...list, itemId];
    setSaved(!exists);
    writeWatchlist(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from watchlist` : `Save ${title} to watchlist`}
      title={saved ? "Saved to watchlist" : "Add to watchlist"}
      className={cn(
        showLabel
          ? "inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          : "grid size-8 place-items-center rounded-full border border-border bg-card/95 text-muted-foreground shadow-xs backdrop-blur-xs transition-colors hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <Heart
        size={16}
        strokeWidth={ICON_STROKE}
        aria-hidden="true"
        className={saved ? "fill-primary text-primary" : "text-muted-foreground"}
      />
      {showLabel && <span>{saved ? t.room.watching : t.room.watch}</span>}
    </button>
  );
}
