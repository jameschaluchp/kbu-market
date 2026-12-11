import { Info } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { cn } from "@/lib/utils";

export function DemoBanner({
  message = "Sample campus listings and simulated KBU Coins wallets for the Life at KBU demo.",
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <Info size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
        Demo data
      </span>
      <span>{message}</span>
    </div>
  );
}
