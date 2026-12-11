import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Coins, ShoppingBag } from "lucide-react";
import "@fontsource-variable/manrope";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { buttonVariants } from "@/components/ui/button";
import { getViewer } from "@/lib/session";
import { coins } from "@/lib/catalog";

export const metadata: Metadata = {
  title: { default: "KBU Market", template: "%s | KBU Market" },
  description: "A second-hand marketplace for students at Kasem Bundit University.",
};
export const viewport: Viewport = { themeColor: "#a43714", viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const viewer = await getViewer();
  return <html lang="en"><body>
    <header className="border-b border-border bg-card">
      <div className="page-shell flex min-h-17 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap text-lg font-extrabold tracking-tight">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground"><ShoppingBag size={21} aria-hidden /></span>
          KBU Market
        </Link>
        <Navigation />
        {viewer ? <Link href="/profile" className={buttonVariants({ variant: "secondary" })} aria-label={coins(viewer.walletBalance) + " demo KBU Coins"}>
          <Coins size={16} aria-hidden /> {coins(viewer.walletBalance)} <span className="hidden lg:inline">coins</span>
        </Link> : <Link href="/signup" className={buttonVariants({ variant: "outline" })}>Join KBU Market</Link>}
      </div>
    </header>
    <main className="page-shell pt-6 pb-28 sm:pt-9 md:pb-12">{children}</main>
    <Navigation mobile />
  </body></html>;
}
