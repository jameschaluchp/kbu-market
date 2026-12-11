"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";

export function ShareButton({ url, title }: { url: string; title: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // User cancelled share sheet or clipboard unavailable.
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={handleShare}
      className="min-h-9 gap-1.5 rounded-full px-2.5 text-sm font-medium text-foreground"
      aria-label={copied ? "Link copied" : `Share ${title}`}
    >
      {copied ? (
        <>
          <Check size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          {t.room.copied}
        </>
      ) : (
        <>
          <Share2 size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
          {t.room.share}
        </>
      )}
    </Button>
  );
}
