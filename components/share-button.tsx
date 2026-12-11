"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON_STROKE } from "@/components/icons";

export function ShareButton({ url, title }: { url: string; title: string }) {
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
      variant="outline"
      onClick={handleShare}
      className="min-h-10 gap-1.5 px-3 text-sm font-medium"
      aria-label={copied ? "Link copied" : `Share ${title}`}
    >
      {copied ? (
        <>
          <Check size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          Copied
        </>
      ) : (
        <>
          <Share2 size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
          Share
        </>
      )}
    </Button>
  );
}
