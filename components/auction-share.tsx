import type { ReactNode } from "react";
import { QrCode } from "lucide-react";
import qrcode from "qrcode-generator";
import { ICON_STROKE } from "@/components/icons";
import { getMessages, type Locale } from "@/lib/i18n";

export function auctionShareUrl(requestHeaders: Headers, id: string) {
  const host = requestHeaders.get("x-forwarded-host")?.split(",")[0].trim()
    || requestHeaders.get("host")?.trim();
  if (!host || !/^(?:[a-z\d.-]{1,253}|\[[0-9a-f:]+\])(?::\d{1,5})?$/i.test(host)) return null;
  const forwarded = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim();
  const local = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
  const protocol = forwarded === "http" || forwarded === "https" ? forwarded : local ? "http" : "https";
  try {
    return new URL("/items/" + encodeURIComponent(id), protocol + "://" + host).href;
  } catch {
    return null;
  }
}

export function AuctionShare({ url, locale = "th" }: { url: string; locale?: Locale }): ReactNode {
  const t = getMessages(locale);
  const code = qrcode(0, "M");
  code.addData(url);
  code.make();
  const size = code.getModuleCount();
  const quietZone = 4;
  const marks: string[] = [];
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      if (code.isDark(row, column)) marks.push(`M${column} ${row}h1v1h-1z`);
    }
  }
  const viewSize = size + quietZone * 2;
  const pixels = viewSize * 4;
  return <details className="group relative">
    <summary className="flex min-h-9 w-fit cursor-pointer list-none items-center gap-1.5 rounded-full bg-primary/10 px-3 text-sm font-semibold text-primary marker:hidden transition-colors hover:bg-primary/18">
      <QrCode size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> {t.room.scanToBid}
    </summary>
    <div className="panel fixed inset-x-4 top-20 z-40 mx-auto w-fit max-w-[calc(100vw-2rem)] space-y-2 p-3 shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mx-0 sm:mt-2 sm:w-max sm:max-w-[85vw] sm:shadow-sm">
      <p className="text-center text-xs font-bold text-muted-foreground">{t.room.scanPrompt}</p>
      <svg width={pixels} height={pixels} viewBox={`${-quietZone} ${-quietZone} ${viewSize} ${viewSize}`}
        role="img" aria-label="QR code to open this auction" shapeRendering="crispEdges"
        className="mx-auto block h-auto max-w-full">
        <rect x={-quietZone} y={-quietZone} width={viewSize} height={viewSize} fill="white" />
        <path d={marks.join("")} fill="black" />
      </svg>
    </div>
  </details>;
}
