import { Info } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { getMessages, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function DemoBanner({
  title,
  message,
  locale = "th",
  className,
}: {
  title?: string;
  message?: string;
  locale?: Locale;
  className?: string;
}) {
  const t = getMessages(locale);
  return (
    <div
      role="note"
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-lg bg-[#fff7f2] px-3.5 py-2 text-xs text-[#7c3413]",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
        <Info size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
        {title ?? t.feed.demoTitle}
      </span>
      <span>{message ?? t.feed.demoFeedMessage}</span>
    </div>
  );
}
